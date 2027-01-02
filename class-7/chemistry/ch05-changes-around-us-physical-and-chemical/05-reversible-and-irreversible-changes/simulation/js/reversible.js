/* Activity 5.5: Reversible and Irreversible Changes — 3D Reversibility Testing Bench
 * Class 7 Chemistry · Chapter 5 (Changes Around Us: Physical and Chemical)
 * Interactive 3D porcelain pedestal on warm oak wooden lab bench testing 8 NCERT changes.
 */
(function () {
  var ITEMS = [
    {
      id: 'wax',
      name: 'Melting Wax Candle',
      short: 'MELTING WAX',
      type: 'reversible',
      runVerb: 'Heat & melt wax',
      revVerb: 'Cool & solidify wax',
      beforeNote: 'A solid ivory wax candle stands upright in a warming dish. Press <b>Run change</b> (or click the 3D candle) to warm and melt it.',
      changedNote: 'Heat has melted the solid wax into a glistening liquid pool — no new substance was formed! Press <b>Try to reverse</b> to cool the wax back down.',
      resultNote: '<b>Reversed!</b> Cooling the molten wax solidified it right back into solid wax. Melting and solidification only change the <b>physical state</b> of wax.',
      clue: 'Melted wax solidifies back on cooling — same substance (wax)'
    },
    {
      id: 'rubber',
      name: 'Stretching a Rubber Band',
      short: 'RUBBER BAND',
      type: 'reversible',
      runVerb: 'Stretch rubber band',
      revVerb: 'Release tension',
      beforeNote: 'A rubber band rests loosely around two sliding brass pegs. Press <b>Run change</b> (or click the apparatus) to pull the pegs apart.',
      changedNote: 'The rubber band stretched longer and thinner under tension, while remaining rubber. Press <b>Try to reverse</b> to release the sliding pegs.',
      resultNote: '<b>Reversed!</b> Once the pulling force is released, the elastic rubber band snaps cleanly back to its original length and shape.',
      clue: 'Returns to original length when stretching force is removed'
    },
    {
      id: 'balloon',
      name: 'Inflating a Balloon',
      short: 'INFLATE BALLOON',
      type: 'reversible',
      runVerb: 'Inflate balloon',
      revVerb: 'Release air',
      beforeNote: 'A deflated red balloon is fitted onto a brass air-valve nozzle. Press <b>Run change</b> (or click the nozzle/balloon) to pump air inside.',
      changedNote: 'Air expanded the elastic balloon into a large round sphere, changing its size and shape. Press <b>Try to reverse</b> to open the release valve.',
      resultNote: '<b>Reversed!</b> Letting the trapped air escape returns the balloon smoothly to its original deflated shape and size.',
      clue: 'Deflating releases the air and restores the original shape'
    },
    {
      id: 'water',
      name: 'Boiling & Condensing Water',
      short: 'BOILING WATER',
      type: 'reversible',
      runVerb: 'Boil water to steam',
      revVerb: 'Cool & condense steam',
      beforeNote: 'Clear liquid water sits in a glass beaker under a cool tilted glass plate. Press <b>Run change</b> to heat the water until it boils.',
      changedNote: 'Boiling turns liquid water into rising water vapour (steam) that clouds the cool glass plate above. Press <b>Try to reverse</b> to cool it.',
      resultNote: '<b>Reversed!</b> On cooling, the steam condensed into clear liquid droplets that dripped right back into the beaker — water is unchanged!',
      clue: 'Water vapour condenses back into liquid water on cooling'
    },
    {
      id: 'paper',
      name: 'Burning a Paper Strip',
      short: 'BURNING PAPER',
      type: 'irreversible',
      runVerb: 'Ignite paper strip',
      revVerb: 'Try to turn ash to paper',
      beforeNote: 'A crisp white paper strip is clipped over a porcelain crucible dish. Press <b>Run change</b> (or click the apparatus) to burn the strip.',
      changedNote: 'The paper curled, glowed bright orange, and burnt into fragile grey ash and smoke. Press <b>Try to reverse</b> to see if paper can be recovered.',
      resultNote: '<b>Cannot reverse!</b> Burning is a chemical change that produced brand-new substances (<b>ash</b> and gases). Ash can never be turned back into paper.',
      clue: 'Burning produces new substances (ash & smoke) that cannot reform paper'
    },
    {
      id: 'egg',
      name: 'Cooking a Raw Egg',
      short: 'COOKING EGG',
      type: 'irreversible',
      runVerb: 'Cook raw egg',
      revVerb: 'Try to un-cook egg',
      beforeNote: 'A raw egg with translucent liquid white and soft yolk sits in a mini skillet. Press <b>Run change</b> to heat the skillet.',
      changedNote: 'Heat turned the clear liquid egg white into a firm, opaque white solid and set the yolk. Press <b>Try to reverse</b> to cool the skillet.',
      resultNote: '<b>Cannot reverse!</b> Even after cooling, the cooked egg stays solid. Heat permanently changed the egg proteins into a new cooked form.',
      clue: 'Heat permanently changes egg proteins — a cooked egg cannot become raw again'
    },
    {
      id: 'roti',
      name: 'Baking Dough into Roti',
      short: 'BAKING ROTI',
      type: 'irreversible',
      runVerb: 'Roll & bake dough',
      revVerb: 'Try to recover raw dough',
      beforeNote: 'A soft ball of raw wheat dough sits on a flat iron griddle (tawa). Press <b>Run change</b> to flatten and bake it into a roti.',
      changedNote: 'The raw dough flattened, puffed with steam, and baked into a brown-spotted roti. Press <b>Try to reverse</b> to see if raw dough can return.',
      resultNote: '<b>Cannot reverse!</b> While rolling dough alone is reversible, <b>baking</b> permanently cooks the flour into a new substance — roti cannot turn back into raw dough.',
      clue: 'Baking cooks the wheat flour permanently into roti — cannot revert to raw dough'
    },
    {
      id: 'curd',
      name: 'Curdling Milk into Curd',
      short: 'MILK TO CURD',
      type: 'irreversible',
      runVerb: 'Set milk into curd',
      revVerb: 'Try to turn curd to milk',
      beforeNote: 'Fresh, smooth white milk fills a glazed ceramic bowl after adding a tiny spoon of starter curd. Press <b>Run change</b> to let it set.',
      changedNote: 'Over several hours, the liquid milk transformed into thick, slightly sour, lumpy curd. Press <b>Try to reverse</b> to test if fresh milk returns.',
      resultNote: '<b>Cannot reverse!</b> Setting milk into curd is a chemical change producing new substances (including lactic acid) — curd can never be turned back into fresh milk.',
      clue: 'New substance (curd) is formed chemically — cannot change back into milk'
    }
  ];

  // World constants matching Class 6/7 wooden lab bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;
  var PEDESTAL_TOP = 0.32;

  // State
  var idx = 0;
  var phase = 'initial'; // 'initial' | 'running' | 'changed' | 'reversing' | 'locked' | 'tested' | 'classified'
  var progress = 0;      // 0 = original, 1 = changed
  var animT = 0;
  var lockedT = 0;
  var clockT = 0;
  var results = [];      // { name, type, picked, correct }

  // 3D engine references
  var initialized3D = false;
  var canvas3d, renderer, scene, camera;
  var pedestalGroup, plaqueCanvas, plaqueTex, statusRingMat;
  var specimenAnchor;
  var apparatusList = []; // { id, group, update(p, dt, time, state) }
  var hoverApparatus = false;

  // Camera orbit
  var DEFAULT_CAM = { theta: 0.26, phi: 1.06, radius: 7.9, ty: 1.05 };
  var targetVec = new THREE.Vector3(0, DEFAULT_CAM.ty, 0);
  var cam = {
    theta: DEFAULT_CAM.theta, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radius, ty: DEFAULT_CAM.ty,
    tTheta: DEFAULT_CAM.theta, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radius, tTy: DEFAULT_CAM.ty
  };

  // Pointer & raycaster
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null; // 'orbit' | 'pinch' | 'hitCandidate' | null
  var downPos = { x: 0, y: 0 };
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;

  // Shared textures
  var sharedTextures = {};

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

  function easeInOut(u) {
    u = LAB.clamp(u, 0, 1);
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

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
    ctx.fillStyle = '#8b5a34';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(5052026);
    for (var p = 0; p < 5; p++) {
      var py = p * (h / 5);
      ctx.fillStyle = p % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,225,188,0.05)';
      ctx.fillRect(0, py, w, h / 5);
      ctx.fillStyle = 'rgba(42,20,8,0.20)';
      ctx.fillRect(0, py, w, 2);
    }
    for (var i = 0; i < 300; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(46,22,8,0.09)' : 'rgba(196,142,92,0.08)';
      ctx.fillRect(0, rand() * h, w, 1 + rand() * 2.5);
    }
  }

  function makeFallbackCeramic(ctx, w, h) {
    ctx.fillStyle = '#f6f8fb';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(50533);
    for (var i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(148,163,184,0.11)';
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }

  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#eaf0f6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148,163,184,0.26)';
    for (var x = 128; x < w; x += 128) ctx.fillRect(x, 0, 2, h);
  }

  function makeFallbackPaper(ctx, w, h) {
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(50599);
    for (var i = 0; i < 240; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(180,170,150,0.12)' : 'rgba(255,255,255,0.16)';
      ctx.fillRect(rand() * w, rand() * h, 8, 1.5);
    }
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

  /* ───────────────────────── Studio Room, Oak Bench & Porcelain Pedestal ───────────────────────── */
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
      map: wallPair.albedo, bumpMap: wallPair.bump, bumpScale: 0.006, roughness: 0.90, metalness: 0.02
    });
    var backWall = new THREE.Mesh(new THREE.PlaneGeometry(26, 12.5), wallMat);
    backWall.position.set(0, FLOOR_Y + 6.25, -5.8);
    backWall.receiveShadow = true;
    g.add(backWall);

    var sideMat = new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.92, metalness: 0.01 });
    [-12.5, 12.5].forEach(function (sx) {
      var side = new THREE.Mesh(new THREE.PlaneGeometry(16, 12.5), sideMat);
      side.position.set(sx, FLOOR_Y + 6.25, 1.2);
      side.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      side.receiveShadow = true;
      g.add(side);
    });

    var trimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65, metalness: 0.05 });
    var baseboard = new THREE.Mesh(new THREE.BoxGeometry(26, 0.32, 0.12), trimMat);
    baseboard.position.set(0, FLOOR_Y + 0.16, -5.74);
    g.add(baseboard);

    var rail = new THREE.Mesh(new THREE.BoxGeometry(26, 0.10, 0.08), trimMat);
    rail.position.set(0, 0.35, -5.76);
    g.add(rail);
    return g;
  }

  function buildWoodenTable(woodPair) {
    var g = new THREE.Group();
    var woodTopMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo, bumpMap: woodPair.bump, bumpScale: 0.012, roughness: 0.62, metalness: 0.04
    });
    var woodLegMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo, color: 0xe2ccb8, roughness: 0.72, metalness: 0.03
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

  function buildPorcelainPedestal(ceramicPair) {
    var g = new THREE.Group();

    var darkBaseMat = new THREE.MeshStandardMaterial({ color: 0x0f2744, roughness: 0.42, metalness: 0.25 });
    var brassMat    = new THREE.MeshStandardMaterial({ color: 0xd4a238, roughness: 0.28, metalness: 0.82 });
    var ceramicMat  = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo, bumpMap: ceramicPair.bump, bumpScale: 0.004,
      color: 0xf8fafc, roughness: 0.24, metalness: 0.04
    });

    // Lower stepped base (y = 0 to 0.18)
    var base = new THREE.Mesh(new THREE.CylinderGeometry(2.22, 2.34, 0.18, 48), darkBaseMat);
    base.position.y = 0.09;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    // Brass accent trim collar
    var trim = new THREE.Mesh(new THREE.TorusGeometry(2.14, 0.032, 12, 64), brassMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.18;
    g.add(trim);

    // Porcelain stage top plate (y = 0.18 to 0.32)
    var plate = new THREE.Mesh(new THREE.CylinderGeometry(2.08, 2.13, 0.14, 48), ceramicMat);
    plate.position.y = 0.25;
    plate.castShadow = true;
    plate.receiveShadow = true;
    g.add(plate);

    // Glowing status ring flush above porcelain edge (y = 0.322) for hover / reversed / locked feedback
    statusRingMat = new THREE.MeshBasicMaterial({
      color: 0xffc20e, transparent: true, opacity: 0.0, side: THREE.DoubleSide
    });
    var statusRing = new THREE.Mesh(new THREE.RingGeometry(1.90, 2.02, 64), statusRingMat);
    statusRing.rotation.x = -Math.PI / 2;
    statusRing.position.y = PEDESTAL_TOP + 0.004;
    g.add(statusRing);

    // Tall, crisp angled lectern nameplate matching Labs 2-4 high-contrast style
    plaqueCanvas = document.createElement('canvas');
    plaqueCanvas.width = 768; plaqueCanvas.height = 192;
    plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
    setSRGB(plaqueTex);
    plaqueTex.anisotropy = 4;

    var plaqueBacking = new THREE.Mesh(
      new THREE.BoxGeometry(2.38, 0.56, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0b1c32, roughness: 0.55, metalness: 0.12 })
    );
    plaqueBacking.position.set(0, 0.24, 2.62);
    plaqueBacking.rotation.x = -0.64;
    plaqueBacking.castShadow = true;
    plaqueBacking.receiveShadow = true;
    g.add(plaqueBacking);

    var plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.30, 0.50),
      new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35 })
    );
    plaqueFace.position.set(0, 0, 0.044);
    plaqueBacking.add(plaqueFace);

    return g;
  }

  function paintPlaque() {
    if (!plaqueCanvas) return;
    var ctx = plaqueCanvas.getContext('2d');
    var w = plaqueCanvas.width, h = plaqueCanvas.height;
    var item = ITEMS[idx];

    ctx.fillStyle = '#0f2744';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffc20e';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 50px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.short, w * 0.5, h * 0.38);

    var sub = 'TEST ' + (idx + 1) + ' OF ' + ITEMS.length;
    var col = '#ffc20e';
    if (phase === 'changed')   { sub = 'CHANGED · TRY TO REVERSE'; col = '#fde047'; }
    else if (phase === 'reversing') { sub = 'REVERSING TO ORIGINAL…'; col = '#6ee7b7'; }
    else if (phase === 'locked')    { sub = 'LOCKED · CANNOT REVERSE'; col = '#fda4af'; }
    else if (phase === 'tested' || phase === 'classified') {
      sub = item.type === 'reversible' ? 'RESTORED TO ORIGINAL' : 'CANNOT REVERSE';
      col = item.type === 'reversible' ? '#6ee7b7' : '#fda4af';
    }
    ctx.fillStyle = col;
    ctx.font = '700 28px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(sub, w * 0.5, h * 0.74);
    plaqueTex.needsUpdate = true;
  }

  /* ───────────────────────── 8 Detailed 3D Apparatus Builders ───────────────────────── */

  // 1. Melting Wax Candle (reversible)
  function buildWaxApparatus() {
    var g = new THREE.Group();
    var metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.82 });
    var heaterBodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.35 });
    var coilMat = new THREE.MeshStandardMaterial({
      color: 0x475569, emissive: new THREE.Color(0xff5500), emissiveIntensity: 0.0, roughness: 0.45
    });

    // Low electric warming base (y = 0 to 0.14)
    var base = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.44, 0.14, 40), heaterBodyMat);
    base.position.y = 0.07;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    // Indicator coil ring on top rim of base (y = 0.145)
    var coil = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.03, 10, 48), coilMat);
    coil.rotation.x = Math.PI / 2;
    coil.position.y = 0.145;
    g.add(coil);

    // Concave brushed steel warming dish (y = 0.14 to 0.30)
    var dishPts = [
      new THREE.Vector2(0.001, 0.14),
      new THREE.Vector2(1.12, 0.14),
      new THREE.Vector2(1.28, 0.28),
      new THREE.Vector2(1.22, 0.30),
      new THREE.Vector2(1.06, 0.18),
      new THREE.Vector2(0.001, 0.18)
    ];
    var dish = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 40), metalMat);
    dish.castShadow = true; dish.receiveShadow = true;
    g.add(dish);

    // Molten wax puddle (y = 0.185)
    var puddleMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7, roughness: 0.14, metalness: 0.05, transparent: true, opacity: 0.94
    });
    var puddle = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.04, 0.07, 40), puddleMat);
    puddle.position.y = 0.215;
    puddle.scale.set(0.45, 0.2, 0.45);
    puddle.receiveShadow = true;
    g.add(puddle);

    // Solid upright candle block (anchored at y = 0.19)
    var candlePivot = new THREE.Group();
    candlePivot.position.y = 0.19;
    g.add(candlePivot);

    var waxMat = new THREE.MeshStandardMaterial({ color: 0xfdf6e3, roughness: 0.42, metalness: 0.02 });
    var candleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.44, 1.38, 32), waxMat);
    candleMesh.position.y = 0.69;
    candleMesh.castShadow = true; candleMesh.receiveShadow = true;
    candlePivot.add(candleMesh);

    // Braided cotton wick + teardrop flame
    var wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.026, 0.18, 10),
      new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.9 })
    );
    wick.position.y = 1.45;
    candlePivot.add(wick);

    var flameMat = new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.0 });
    var flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb, transparent: true, opacity: 0.0 });
    var flame = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), flameMat);
    flame.scale.set(0.75, 1.85, 0.75);
    flame.position.y = 1.65;
    candlePivot.add(flame);

    var flameCore = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), flameCoreMat);
    flameCore.scale.set(0.7, 1.5, 0.7);
    flameCore.position.y = 1.61;
    candlePivot.add(flameCore);

    return {
      id: 'wax',
      group: g,
      update: function (p, dt, time, st) {
        var u = easeInOut(p);
        // Candle shrinks down into molten puddle
        var hScale = lerp(1.0, 0.12, u);
        var rScale = lerp(1.0, 1.18, u);
        candlePivot.scale.set(rScale, hScale, rScale);

        // Puddle widens and glistens as wax melts
        var pRad = lerp(0.42, 1.05, u);
        var pHeight = lerp(0.18, 1.05, u);
        puddle.scale.set(pRad, pHeight, pRad);
        puddleMat.roughness = lerp(0.44, 0.10, u);
        puddleMat.color.setHex(u > 0.3 ? 0xfde68a : 0xfdf6e3);

        // Heater glow: warm orange when melting, cool icy-blue when cooling/reversing
        if (st === 'running') {
          coilMat.emissive.setHex(0xff5a00);
          coilMat.emissiveIntensity = 1.2 + Math.sin(time * 9) * 0.25;
        } else if (st === 'reversing') {
          coilMat.emissive.setHex(0x38bdf8);
          coilMat.emissiveIntensity = 1.0 + Math.sin(time * 7) * 0.2;
        } else if (st === 'changed') {
          coilMat.emissive.setHex(0xff6b00);
          coilMat.emissiveIntensity = 0.45;
        } else {
          coilMat.emissiveIntensity = 0.0;
        }

        // Gentle candle flame while warming/melting
        var showFlame = (st === 'running' && p < 0.85) ? (1 - p * 0.9) : 0;
        flameMat.opacity = showFlame * 0.92;
        flameCoreMat.opacity = showFlame;
        flame.rotation.z = Math.sin(time * 16) * 0.12;
      }
    };
  }

  // 2. Stretching a Rubber Band (reversible)
  function buildRubberApparatus() {
    var g = new THREE.Group();

    // Brushed aluminium rail with clean engraved metric tick marks (no stretched text!)
    var metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.74 });
    var slotMat  = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.2 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a133, roughness: 0.25, metalness: 0.85 });
    var tickMat  = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.3 });

    var rail = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.18, 0.82), metalMat);
    rail.position.y = 0.09;
    rail.castShadow = true; rail.receiveShadow = true;
    g.add(rail);

    // Subtle dark anodized front trim bar + crisp 3D engraved scale ticks along front top edge
    var trimBar = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.04, 0.02), slotMat);
    trimBar.position.set(0, 0.09, 0.41);
    g.add(trimBar);
    for (var ti = -10; ti <= 10; ti++) {
      var major = ti % 5 === 0;
      var tick = new THREE.Mesh(
        new THREE.BoxGeometry(major ? 0.024 : 0.014, 0.008, major ? 0.14 : 0.08),
        tickMat
      );
      tick.position.set(ti * 0.14, 0.184, 0.30 + (major ? 0 : 0.03));
      g.add(tick);
    }

    var slot = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.03, 0.14), slotMat);
    slot.position.y = 0.175;
    g.add(slot);

    // Two sliding brass peg carriages
    function makePeg() {
      var pg = new THREE.Group();
      var slider = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.42), new THREE.MeshStandardMaterial({ color: 0x0f2744, roughness: 0.45, metalness: 0.3 }));
      slider.position.y = 0.25;
      slider.castShadow = true;
      pg.add(slider);

      var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.84, 24), brassMat);
      shaft.position.y = 0.72;
      shaft.castShadow = true;
      pg.add(shaft);

      var cap = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 16), brassMat);
      cap.position.y = 1.15;
      cap.castShadow = true;
      pg.add(cap);
      return pg;
    }

    var pegL = makePeg();
    var pegR = makePeg();
    g.add(pegL);
    g.add(pegR);

    // Continuous rubber band built from two straight strips + two end arcs so it wraps cleanly around the pegs!
    var bandMat = new THREE.MeshStandardMaterial({ color: 0xd94632, roughness: 0.52, metalness: 0.04 });
    var bandY = 0.74;
    var bandR = 0.122;

    var frontStrip = new THREE.Mesh(new THREE.BoxGeometry(1, 0.11, 0.045), bandMat);
    var backStrip  = new THREE.Mesh(new THREE.BoxGeometry(1, 0.11, 0.045), bandMat);
    frontStrip.castShadow = true; backStrip.castShadow = true;
    g.add(frontStrip); g.add(backStrip);

    var endArcGeo = new THREE.CylinderGeometry(bandR + 0.022, bandR + 0.022, 0.11, 20, 1, true, 0, Math.PI);
    var leftArc = new THREE.Mesh(endArcGeo, bandMat);
    leftArc.rotation.y = Math.PI;
    var rightArc = new THREE.Mesh(endArcGeo, bandMat);
    g.add(leftArc); g.add(rightArc);

    return {
      id: 'rubber',
      group: g,
      update: function (p) {
        var u = easeInOut(p);
        var halfDist = lerp(0.50, 1.32, u);
        pegL.position.x = -halfDist;
        pegR.position.x = halfDist;

        var bandH = lerp(1.0, 0.62, u);
        var bandThick = lerp(1.0, 0.65, u);
        frontStrip.scale.set(halfDist * 2, bandH, bandThick);
        backStrip.scale.set(halfDist * 2, bandH, bandThick);
        frontStrip.position.set(0, bandY, bandR);
        backStrip.position.set(0, bandY, -bandR);

        leftArc.position.set(-halfDist, bandY, 0);
        rightArc.position.set(halfDist, bandY, 0);
        leftArc.scale.set(1, bandH, 1);
        rightArc.scale.set(1, bandH, 1);

        // Brighten slightly under elastic stretch
        bandMat.color.setRGB(lerp(0.84, 0.96, u), lerp(0.25, 0.34, u), lerp(0.18, 0.24, u));
      }
    };
  }

  // 3. Inflating a Balloon (reversible)
  function buildBalloonApparatus() {
    var g = new THREE.Group();
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a238, roughness: 0.26, metalness: 0.84 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.44, metalness: 0.55 });

    // Manifold valve base (y = 0 to 0.30)
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.92, 0.28, 36), steelMat);
    base.position.y = 0.14;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    // Upright tapered brass nozzle (y = 0.28 to 0.72)
    var nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.44, 24), brassMat);
    nozzle.position.y = 0.50;
    nozzle.castShadow = true;
    g.add(nozzle);

    var collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.028, 12, 24), brassMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.70;
    g.add(collar);

    // Side valve lever (rotates when inflating/deflating)
    var leverPivot = new THREE.Group();
    leverPivot.position.set(0.55, 0.22, 0);
    g.add(leverPivot);
    var leverStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.44, 12), brassMat);
    leverStem.rotation.z = Math.PI / 2;
    leverStem.position.x = 0.22;
    leverPivot.add(leverStem);
    var leverKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
    );
    leverKnob.position.x = 0.44;
    leverPivot.add(leverKnob);

    // Mini pressure dial facing front
    var dialCanvas = document.createElement('canvas');
    dialCanvas.width = 128; dialCanvas.height = 128;
    var dctx = dialCanvas.getContext('2d');
    dctx.fillStyle = '#ffffff';
    dctx.beginPath(); dctx.arc(64, 64, 58, 0, Math.PI * 2); dctx.fill();
    dctx.strokeStyle = '#0f2744'; dctx.lineWidth = 6; dctx.stroke();
    dctx.strokeStyle = '#64748b'; dctx.lineWidth = 3;
    for (var k = 0; k <= 8; k++) {
      var a = Math.PI * 0.75 + (k / 8) * Math.PI * 1.5;
      dctx.beginPath();
      dctx.moveTo(64 + Math.cos(a) * 38, 64 + Math.sin(a) * 38);
      dctx.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50);
      dctx.stroke();
    }
    var dialTex = new THREE.CanvasTexture(dialCanvas);
    setSRGB(dialTex);

    var gaugeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.10, 24), brassMat);
    gaugeBody.rotation.x = Math.PI / 2;
    gaugeBody.position.set(-0.56, 0.36, 0.48);
    g.add(gaugeBody);

    var gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.19, 24), new THREE.MeshBasicMaterial({ map: dialTex }));
    gaugeFace.position.set(-0.56, 0.36, 0.535);
    g.add(gaugeFace);

    var needle = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.14, 0.01),
      new THREE.MeshBasicMaterial({ color: 0xdc2626 })
    );
    needle.position.set(-0.56, 0.36, 0.545);
    g.add(needle);

    // Glossy ruby-red latex balloon mounted cleanly on nozzle top (y = 0.72)
    var balloonPivot = new THREE.Group();
    balloonPivot.position.y = 0.72;
    g.add(balloonPivot);

    var latexMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48, roughness: 0.24, metalness: 0.06
    });
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.12, 24), latexMat);
    neck.position.y = 0.04;
    balloonPivot.add(neck);

    var body = new THREE.Mesh(new THREE.SphereGeometry(0.84, 36, 28), latexMat);
    body.castShadow = true; body.receiveShadow = true;
    balloonPivot.add(body);

    return {
      id: 'balloon',
      group: g,
      update: function (p, dt, time) {
        var u = easeInOut(p);
        var sx = lerp(0.24, 1.0, u);
        var sy = lerp(0.32, 1.12, u);
        var sz = lerp(0.24, 1.0, u);
        body.scale.set(sx, sy, sz);
        // Keep bottom of balloon anchored right at top of neck (y = 0.08 + radius*sy)
        body.position.y = 0.06 + 0.80 * sy;
        // Slight limp droop when deflated, upright & gently bobbing when inflated
        balloonPivot.rotation.z = lerp(0.38, Math.sin(time * 2.4) * 0.03, u);
        leverPivot.rotation.z = lerp(0, 0.55, u);
        needle.rotation.z = lerp(2.1, -1.7, u);
      }
    };
  }

  // 4. Boiling & Condensing Water (reversible)
  function buildWaterApparatus() {
    var g = new THREE.Group();

    var plateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.4 });
    var coilMat  = new THREE.MeshStandardMaterial({
      color: 0x475569, emissive: new THREE.Color(0xff4500), emissiveIntensity: 0, roughness: 0.4
    });

    // Hotplate base (y = 0 to 0.24)
    var hotplate = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.24, 36), plateMat);
    hotplate.position.y = 0.12;
    hotplate.castShadow = true; hotplate.receiveShadow = true;
    g.add(hotplate);

    var heaterGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.025, 32), coilMat);
    heaterGlow.position.y = 0.248;
    g.add(heaterGlow);

    // Clear borosilicate beaker (y = 0.26 to 1.48)
    var beakerPts = [
      new THREE.Vector2(0.001, 0.26),
      new THREE.Vector2(0.60, 0.26),
      new THREE.Vector2(0.65, 0.32),
      new THREE.Vector2(0.65, 1.42),
      new THREE.Vector2(0.70, 1.49),
      new THREE.Vector2(0.66, 1.50),
      new THREE.Vector2(0.61, 1.42),
      new THREE.Vector2(0.60, 0.33),
      new THREE.Vector2(0.001, 0.33)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xeff8ff, roughness: 0.08, metalness: 0.10, transparent: true, opacity: 0.34,
      depthWrite: false, side: THREE.DoubleSide
    });
    var beaker = new THREE.Mesh(new THREE.LatheGeometry(beakerPts, 36), glassMat);
    g.add(beaker);

    // Water body inside beaker
    var waterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.66
    });
    var waterBody = new THREE.Mesh(new THREE.CylinderGeometry(0.585, 0.585, 0.72, 32), waterMat);
    waterBody.position.y = 0.34 + 0.36;
    g.add(waterBody);

    // Boiling bubbles inside water
    var bubbles = [];
    var bubGeo = new THREE.SphereGeometry(0.042, 10, 10);
    var bubMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.1, transparent: true, opacity: 0.75 });
    for (var b = 0; b < 10; b++) {
      var bm = new THREE.Mesh(bubGeo, bubMat);
      var ang = (b / 10) * Math.PI * 2;
      var rad = 0.12 + (b % 3) * 0.15;
      bm.position.set(Math.cos(ang) * rad, 0.42, Math.sin(ang) * rad);
      bm.userData = { phase: b * 0.37, x: bm.position.x, z: bm.position.z };
      g.add(bm);
      bubbles.push(bm);
    }

    // Retort stand holding tilted glass condensation plate cleanly above beaker
    var standMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.72 });
    var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.38, 16), standMat);
    rod.position.set(-1.18, 1.19, 0);
    rod.castShadow = true;
    g.add(rod);

    var clampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.84, 12), standMat);
    clampArm.rotation.z = Math.PI / 2;
    clampArm.position.set(-0.76, 2.10, 0);
    g.add(clampArm);

    var plateGroup = new THREE.Group();
    plateGroup.position.set(0.02, 2.08, 0);
    plateGroup.rotation.z = -0.32; // tilted cool glass plate
    g.add(plateGroup);

    var condPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.05, 1.16),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.10, metalness: 0.08, transparent: true, opacity: 0.56 })
    );
    plateGroup.add(condPlate);

    // Condensation droplets forming on underside of tilted glass plate
    var condDrops = [];
    var dropGeo = new THREE.SphereGeometry(0.052, 12, 10);
    var dropMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.08, transparent: true, opacity: 0.86 });
    for (var d = 0; d < 12; d++) {
      var dm = new THREE.Mesh(dropGeo, dropMat);
      var gx = -0.45 + (d % 4) * 0.30;
      var gz = -0.32 + Math.floor(d / 4) * 0.32;
      dm.position.set(gx, -0.045, gz);
      dm.scale.set(0.01, 0.01, 0.01);
      plateGroup.add(dm);
      condDrops.push(dm);
    }

    // Falling condensed drip returning to beaker on cooling/reversing
    var drip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), dropMat);
    drip.scale.set(0.75, 1.35, 0.75);
    drip.visible = false;
    g.add(drip);

    // Rising translucent steam puffs
    var puffs = [];
    var puffGeo = new THREE.SphereGeometry(0.14, 12, 12);
    var puffMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false });
    for (var s = 0; s < 8; s++) {
      var pm = new THREE.Mesh(puffGeo, puffMat.clone());
      pm.userData = { phase: s / 8, x: (s % 3 - 1) * 0.18, z: (Math.floor(s / 3) - 1) * 0.14 };
      g.add(pm);
      puffs.push(pm);
    }

    return {
      id: 'water',
      group: g,
      update: function (p, dt, time, st) {
        var u = easeInOut(p);
        // Water level lowers slightly as steam rises, restores on condensing back
        var waterH = lerp(1.0, 0.78, u);
        waterBody.scale.set(1, waterH, 1);
        waterBody.position.y = 0.34 + 0.36 * waterH;

        // Heater glow
        if (st === 'running' || st === 'changed') {
          coilMat.emissive.setHex(0xff4500);
          coilMat.emissiveIntensity = st === 'running' ? 1.45 : 0.75;
        } else {
          coilMat.emissiveIntensity = 0;
        }

        // Bubbles active while boiling
        var boilAmt = u > 0.12 && st !== 'reversing' ? Math.min(1, (u - 0.12) * 1.4) : (st === 'reversing' ? u * 0.3 : 0);
        bubbles.forEach(function (bm) {
          bm.visible = boilAmt > 0.05;
          var cyc = (time * 1.8 + bm.userData.phase) % 1;
          bm.position.set(bm.userData.x, 0.38 + cyc * (0.62 * waterH), bm.userData.z);
          var sc = Math.sin(cyc * Math.PI) * boilAmt;
          bm.scale.setScalar(Math.max(0.01, sc));
        });

        // Steam wisps rising to glass plate
        puffs.forEach(function (pm) {
          var cyc = (time * 0.95 + pm.userData.phase) % 1;
          pm.position.set(
            pm.userData.x + Math.sin(time * 2 + pm.userData.phase * 6) * 0.08,
            1.02 + cyc * 0.95,
            pm.userData.z
          );
          var sc = 0.55 + cyc * 1.25;
          pm.scale.setScalar(sc);
          pm.material.opacity = Math.sin(cyc * Math.PI) * u * (st === 'reversing' ? 0.25 : 0.42);
        });

        // Condensation droplets grow on cool glass plate
        condDrops.forEach(function (dm, i) {
          var ds = LAB.clamp((u - 0.15) * 1.25, 0, 1) * (0.75 + 0.25 * Math.sin(i * 1.7));
          dm.scale.set(Math.max(0.01, ds), Math.max(0.01, ds * 0.65), Math.max(0.01, ds));
          dm.visible = ds > 0.04;
        });

        // Falling condensed droplet during reverse cooling
        if (st === 'reversing' && p > 0.08) {
          drip.visible = true;
          var dCyc = (time * 2.1) % 1;
          drip.position.set(0.18, lerp(1.92, 0.95, dCyc * dCyc), 0);
        } else {
          drip.visible = false;
        }
      }
    };
  }

  // 5. Burning a Paper Strip (irreversible)
  function buildPaperApparatus(paperPair) {
    var g = new THREE.Group();
    var dishMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.04 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xc8962e, roughness: 0.30, metalness: 0.80 });

    // Heat-resistant white porcelain dish (y = 0 to 0.20)
    var dishPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(1.06, 0.0),
      new THREE.Vector2(1.24, 0.20),
      new THREE.Vector2(1.16, 0.22),
      new THREE.Vector2(1.00, 0.07),
      new THREE.Vector2(0.001, 0.07)
    ];
    var dish = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 40), dishMat);
    dish.castShadow = true; dish.receiveShadow = true;
    g.add(dish);

    // Brass clip holder on left side holding paper cleanly above dish
    var clipStand = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.66, 16), brassMat);
    clipStand.position.set(-1.05, 0.38, 0);
    clipStand.castShadow = true;
    g.add(clipStand);

    var clipHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.24), brassMat);
    clipHead.position.set(-0.94, 0.68, 0);
    g.add(clipHead);

    // Crisp rectangular paper strip (multi-segment plane so it curls while burning!)
    var paperMat = new THREE.MeshStandardMaterial({
      map: paperPair.albedo, color: 0xfdfcf8, roughness: 0.88, metalness: 0.0,
      emissive: new THREE.Color(0xff5500), emissiveIntensity: 0.0, side: THREE.DoubleSide
    });
    var paperStrip = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.025, 0.56), paperMat);
    paperStrip.position.set(-0.22, 0.68, 0);
    paperStrip.castShadow = true;
    g.add(paperStrip);

    // Animated flame during burning
    var flameMat = new THREE.MeshBasicMaterial({ color: 0xff7b00, transparent: true, opacity: 0.0 });
    var flame = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), flameMat);
    flame.scale.set(0.85, 1.8, 0.85);
    flame.position.set(0.15, 0.85, 0);
    g.add(flame);

    // Fragile grey-charcoal ash pile inside dish (y = 0.08)
    var ashGroup = new THREE.Group();
    ashGroup.position.set(0.05, 0.08, 0);
    g.add(ashGroup);
    var ashMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.96, metalness: 0.02 });
    var charMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.95, metalness: 0.02 });

    var ashMound = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.24, 18), ashMat);
    ashMound.position.y = 0.11;
    ashMound.scale.set(1.2, 0.85, 0.95);
    ashMound.castShadow = true; ashMound.receiveShadow = true;
    ashGroup.add(ashMound);

    var rand = seeded(5511);
    for (var f = 0; f < 14; f++) {
      var flake = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.10), f % 3 === 0 ? charMat : ashMat);
      flake.position.set((rand() - 0.5) * 0.92, 0.03 + rand() * 0.12, (rand() - 0.5) * 0.68);
      flake.rotation.set(rand() * 0.6, rand() * Math.PI, rand() * 0.5);
      ashGroup.add(flake);
    }

    // Soft grey smoke puffs
    var smokes = [];
    var smokeGeo = new THREE.SphereGeometry(0.15, 12, 12);
    for (var s = 0; s < 6; s++) {
      var sm = new THREE.Mesh(smokeGeo, new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0, depthWrite: false }));
      sm.userData = { phase: s / 6, x: (s % 3 - 1) * 0.14 };
      g.add(sm);
      smokes.push(sm);
    }

    return {
      id: 'paper',
      group: g,
      update: function (p, dt, time, st) {
        var u = easeInOut(p);

        // Paper shrinks, chars black, and collapses into ash
        var stripRemain = Math.max(0.001, 1 - u * 0.96);
        paperStrip.visible = u < 0.96;
        paperStrip.scale.set(stripRemain, 1, lerp(1, 0.45, u));
        paperStrip.position.set(-0.92 + 0.70 * stripRemain, lerp(0.68, 0.36, u * u), 0);
        paperStrip.rotation.z = lerp(0, -0.45, u);
        paperMat.color.setRGB(lerp(0.99, 0.18, u), lerp(0.98, 0.16, u), lerp(0.95, 0.16, u));
        paperMat.emissiveIntensity = (u > 0.05 && u < 0.88) ? Math.sin(u * Math.PI) * 1.4 : 0;

        // Flame burns brightly mid-way through
        var fl = (st === 'running' && u > 0.04 && u < 0.86) ? Math.sin(u / 0.86 * Math.PI) : 0;
        flameMat.opacity = fl * 0.92;
        flame.position.x = -0.92 + 1.35 * stripRemain;
        flame.position.y = paperStrip.position.y + 0.18;
        flame.scale.set(0.75 * fl + 0.1, (1.6 + Math.sin(time * 22) * 0.25) * fl + 0.1, 0.75 * fl + 0.1);

        // Ash mound grows in dish
        var ashScale = LAB.clamp((u - 0.18) / 0.82, 0.001, 1);
        ashGroup.visible = u > 0.18;
        ashGroup.scale.set(ashScale, ashScale, ashScale);

        // Smoke trails drift up while burning and faintly after
        var smAmp = st === 'running' ? Math.sin(u * Math.PI) * 0.48 : (u > 0.8 ? 0.16 : 0);
        smokes.forEach(function (sm) {
          var cyc = (time * 0.65 + sm.userData.phase) % 1;
          sm.position.set(sm.userData.x + Math.sin(time * 2 + sm.userData.phase * 5) * 0.14, 0.45 + cyc * 1.45, 0);
          sm.scale.setScalar(0.6 + cyc * 1.5);
          sm.material.opacity = Math.sin(cyc * Math.PI) * smAmp;
        });
      }
    };
  }

  // 6. Cooking a Raw Egg (irreversible)
  function buildEggApparatus() {
    var g = new THREE.Group();
    var burnerMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.35 });
    var coilMat   = new THREE.MeshStandardMaterial({ color: 0x475569, emissive: new THREE.Color(0xff4500), emissiveIntensity: 0, roughness: 0.4 });
    var ironMat   = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.58, metalness: 0.65 });

    // Low ceramic burner (y = 0 to 0.16)
    var burner = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.06, 0.16, 36), burnerMat);
    burner.position.y = 0.08;
    burner.castShadow = true; burner.receiveShadow = true;
    g.add(burner);

    var coil = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.028, 10, 40), coilMat);
    coil.rotation.x = Math.PI / 2;
    coil.position.y = 0.165;
    g.add(coil);

    // Cast-iron mini skillet (y = 0.17 to 0.39)
    var panPts = [
      new THREE.Vector2(0.001, 0.17),
      new THREE.Vector2(0.96, 0.17),
      new THREE.Vector2(1.12, 0.38),
      new THREE.Vector2(1.05, 0.39),
      new THREE.Vector2(0.91, 0.22),
      new THREE.Vector2(0.001, 0.22)
    ];
    var pan = new THREE.Mesh(new THREE.LatheGeometry(panPts, 40), ironMat);
    pan.castShadow = true; pan.receiveShadow = true;
    g.add(pan);

    // Riveted skillet handle extending cleanly to +X
    var handle = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.16), ironMat);
    handle.position.set(1.44, 0.42, 0);
    handle.rotation.z = 0.14;
    handle.castShadow = true;
    g.add(handle);

    // Organic egg white shape (ExtrudeGeometry) sitting inside skillet at y = 0.225
    var eggShape = new THREE.Shape();
    var pts = 32;
    for (var i = 0; i <= pts; i++) {
      var a = (i / pts) * Math.PI * 2;
      var rad = 0.72 + Math.sin(a * 3) * 0.07 + Math.cos(a * 2 + 0.6) * 0.06;
      var x = Math.cos(a) * rad;
      var y = Math.sin(a) * rad;
      if (i === 0) eggShape.moveTo(x, y); else eggShape.lineTo(x, y);
    }
    var whiteGeo = new THREE.ExtrudeGeometry(eggShape, { depth: 0.065, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.03, bevelSegments: 4 });
    whiteGeo.rotateX(Math.PI / 2);

    var whiteMat = new THREE.MeshStandardMaterial({
      color: 0xfefce8, roughness: 0.10, metalness: 0.04, transparent: true, opacity: 0.42
    });
    var eggWhite = new THREE.Mesh(whiteGeo, whiteMat);
    eggWhite.position.y = 0.29;
    eggWhite.receiveShadow = true;
    g.add(eggWhite);

    // Subtle crispy cooked edge ring (fades in when cooked)
    var edgeMat = new THREE.MeshStandardMaterial({ color: 0xd99b52, roughness: 0.78, transparent: true, opacity: 0.0 });
    var edgeRing = new THREE.Mesh(new THREE.TorusGeometry(0.73, 0.022, 8, 36), edgeMat);
    edgeRing.rotation.x = Math.PI / 2;
    edgeRing.position.y = 0.245;
    g.add(edgeRing);

    // Domed golden egg yolk
    var yolkMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.12, metalness: 0.05 });
    var yolk = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), yolkMat);
    yolk.scale.set(1.0, 0.56, 1.0);
    yolk.position.set(0.06, 0.30, -0.04);
    yolk.castShadow = true;
    g.add(yolk);

    // Sizzle wisps
    var wisps = [];
    var wGeo = new THREE.SphereGeometry(0.09, 10, 10);
    for (var s = 0; s < 5; s++) {
      var wm = new THREE.Mesh(wGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      wm.userData = { phase: s / 5, x: (s - 2) * 0.22, z: ((s % 2) - 0.5) * 0.24 };
      g.add(wm);
      wisps.push(wm);
    }

    return {
      id: 'egg',
      group: g,
      update: function (p, dt, time, st) {
        var u = easeInOut(p);
        // Translucent raw gel → firm opaque matte cooked white
        whiteMat.opacity = lerp(0.38, 0.99, u);
        whiteMat.roughness = lerp(0.08, 0.52, u);
        whiteMat.color.setRGB(lerp(0.95, 1.0, u), lerp(0.96, 0.99, u), lerp(0.86, 0.97, u));
        eggWhite.scale.set(1, lerp(0.75, 1.35, u), 1);
        edgeMat.opacity = LAB.clamp((u - 0.55) * 1.9, 0, 0.72);

        // Yolk sets firmer and slightly more matte golden
        yolkMat.roughness = lerp(0.10, 0.44, u);
        yolkMat.color.setRGB(lerp(0.98, 0.96, u), lerp(0.62, 0.72, u), lerp(0.04, 0.14, u));
        yolk.position.y = lerp(0.28, 0.34, u);

        coilMat.emissiveIntensity = st === 'running' ? 1.35 : (st === 'changed' ? 0.35 : 0);

        var sizzle = st === 'running' ? Math.sin(u * Math.PI) * 0.35 : 0;
        wisps.forEach(function (wm) {
          var cyc = (time * 1.2 + wm.userData.phase) % 1;
          wm.position.set(wm.userData.x, 0.42 + cyc * 0.85, wm.userData.z);
          wm.scale.setScalar(0.5 + cyc * 1.1);
          wm.material.opacity = Math.sin(cyc * Math.PI) * sizzle;
        });
      }
    };
  }

  // 7. Baking Dough into Roti (irreversible) — Nano Banana photorealistic roti texture!
  function buildRotiApparatus() {
    var g = new THREE.Group();
    var burnerMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.52, metalness: 0.4 });
    var coilMat   = new THREE.MeshStandardMaterial({ color: 0x475569, emissive: new THREE.Color(0xff4500), emissiveIntensity: 0, roughness: 0.4 });
    var tawaMat   = new THREE.MeshStandardMaterial({ color: 0x1f242c, roughness: 0.58, metalness: 0.64 });

    // Heating ring base (y = 0 to 0.16)
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.16, 36), burnerMat);
    base.position.y = 0.08;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    var coil = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.028, 10, 40), coilMat);
    coil.rotation.x = Math.PI / 2;
    coil.position.y = 0.165;
    g.add(coil);

    // Traditional concave cast-iron tawa (y = 0.18 to 0.28)
    var tawaPts = [
      new THREE.Vector2(0.001, 0.18),
      new THREE.Vector2(1.06,  0.18),
      new THREE.Vector2(1.22,  0.26),
      new THREE.Vector2(1.18,  0.285),
      new THREE.Vector2(1.00,  0.23),
      new THREE.Vector2(0.001, 0.225)
    ];
    var tawa = new THREE.Mesh(new THREE.LatheGeometry(tawaPts, 44), tawaMat);
    tawa.castShadow = true; tawa.receiveShadow = true;
    g.add(tawa);

    var handleWood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.075, 0.86, 14),
      new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.72 })
    );
    handleWood.rotation.z = Math.PI / 2 - 0.16;
    handleWood.position.set(1.56, 0.34, 0);
    handleWood.castShadow = true;
    g.add(handleWood);

    // High-res 512x512 canvas blending soft raw wheat dough -> Nano Banana cooked Indian roti!
    var rotiCanvas = document.createElement('canvas');
    rotiCanvas.width = 512; rotiCanvas.height = 512;
    var rotiTex = new THREE.CanvasTexture(rotiCanvas);
    setSRGB(rotiTex);
    rotiTex.anisotropy = 4;

    var rotiImg = null;
    var lastBakePaint = -1;
    function paintRoti(bakeAmt) {
      var q = Math.round(bakeAmt * 30);
      if (q === lastBakePaint) return;
      lastBakePaint = q;
      var ctx = rotiCanvas.getContext('2d');
      // Soft matte raw atta dough base with fine whole-wheat bran specks
      var dg = ctx.createRadialGradient(256, 256, 20, 256, 256, 260);
      dg.addColorStop(0.0, '#f3e5c8');
      dg.addColorStop(0.75, '#e8d5b0');
      dg.addColorStop(1.0, '#d8c094');
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, 512, 512);

      var rand = seeded(7701);
      for (var s = 0; s < 420; s++) {
        ctx.fillStyle = s % 3 === 0 ? 'rgba(155,112,64,0.16)' : 'rgba(255,250,238,0.22)';
        ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 3, 2 + rand() * 3);
      }

      if (bakeAmt > 0.02) {
        if (rotiImg) {
          ctx.save();
          ctx.globalAlpha = LAB.clamp(bakeAmt, 0, 1);
          ctx.drawImage(rotiImg, 0, 0, 512, 512);
          ctx.restore();
        } else {
          // Clean natural fallback toasted chapati mottling if texture is still loading
          ctx.save();
          ctx.globalAlpha = LAB.clamp(bakeAmt, 0, 1);
          ctx.fillStyle = '#e4c38e';
          ctx.fillRect(0, 0, 512, 512);
          var rf = seeded(7799);
          for (var k = 0; k < 48; k++) {
            var bx = 56 + rf() * 400, by = 56 + rf() * 400, br = 12 + rf() * 28;
            var bg = ctx.createRadialGradient(bx, by, 1, bx, by, br);
            bg.addColorStop(0, 'rgba(128, 66, 22, 0.72)');
            bg.addColorStop(0.55, 'rgba(176, 108, 44, 0.36)');
            bg.addColorStop(1, 'rgba(176, 108, 44, 0)');
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
      }
      rotiTex.needsUpdate = true;
    }

    var rImg = new Image();
    rImg.crossOrigin = 'anonymous';
    rImg.onload = function () {
      rotiImg = rImg;
      lastBakePaint = -1;
      paintRoti(LAB.clamp((easeInOut(progress) - 0.35) / 0.65, 0, 1));
    };
    rImg.src = 'textures/roti-albedo.jpg';
    paintRoti(0);

    // Sculpted sphere with clean TOP-DOWN PLANAR UVs so the flatbread texture maps naturally with zero pole pinching!
    var doughGeo = new THREE.SphereGeometry(0.48, 40, 24);
    var dPos = doughGeo.attributes.position;
    var dUv  = doughGeo.attributes.uv;
    for (var vi = 0; vi < dPos.count; vi++) {
      var vx = dPos.getX(vi), vy = dPos.getY(vi), vz = dPos.getZ(vi);
      // Slight natural hand-rolled organic irregularity around circumference
      var ang = Math.atan2(vz, vx);
      var edgeWobble = 1.0 + Math.sin(ang * 3 + 0.5) * 0.025 + Math.cos(ang * 5 - 0.4) * 0.015;
      vx *= edgeWobble;
      vz *= edgeWobble;
      dPos.setXYZ(vi, vx, vy, vz);
      dUv.setXY(vi, LAB.clamp(0.5 + (vx / 0.98), 0.02, 0.98), LAB.clamp(0.5 + (vz / 0.98), 0.02, 0.98));
    }
    dPos.needsUpdate = true;
    dUv.needsUpdate = true;
    doughGeo.computeVertexNormals();

    var doughMesh = new THREE.Mesh(
      doughGeo,
      new THREE.MeshStandardMaterial({ map: rotiTex, roughness: 0.88, metalness: 0.01 })
    );
    doughMesh.position.y = 0.24 + 0.36;
    doughMesh.castShadow = true; doughMesh.receiveShadow = true;
    g.add(doughMesh);

    return {
      id: 'roti',
      group: g,
      update: function (p, dt, time, st) {
        var u = easeInOut(p);
        // First half: dough ball flattens cleanly into thin circular chapati
        var flat = LAB.clamp(u / 0.52, 0, 1);
        // Second half: roti bakes and gently puffs like a real phulka
        var bake = LAB.clamp((u - 0.32) / 0.68, 0, 1);
        var puff = Math.sin(bake * Math.PI * 0.78) * 0.14;

        var radScale = lerp(0.88, 1.98, flat);
        var yScale   = lerp(0.76, 0.095, flat) + puff;
        doughMesh.scale.set(radScale, yScale, radScale);
        doughMesh.position.y = 0.232 + 0.46 * yScale;

        paintRoti(bake);
        coilMat.emissiveIntensity = (st === 'running' && u > 0.28) ? 1.4 : (st === 'changed' ? 0.35 : 0);
      }
    };
  }

  // 8. Curdling Milk into Curd (irreversible) — realistic creamy set dahi with spoon scoop!
  function buildCurdApparatus(ceramicPair) {
    var g = new THREE.Group();

    // Glazed porcelain katori / bowl (y = 0 to 0.88)
    var bowlPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.62, 0.0),
      new THREE.Vector2(0.88, 0.34),
      new THREE.Vector2(0.96, 0.84),
      new THREE.Vector2(0.90, 0.88),
      new THREE.Vector2(0.84, 0.82),
      new THREE.Vector2(0.76, 0.32),
      new THREE.Vector2(0.54, 0.09),
      new THREE.Vector2(0.001, 0.09)
    ];
    var bowlMat = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo, color: 0xe4eef9, roughness: 0.20, metalness: 0.05
    });
    var bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 44), bowlMat);
    bowl.castShadow = true; bowl.receiveShadow = true;
    g.add(bowl);

    // Subtle decorative cobalt stripe near rim
    var rimStripe = new THREE.Mesh(
      new THREE.TorusGeometry(0.935, 0.016, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.32 })
    );
    rimStripe.rotation.x = Math.PI / 2;
    rimStripe.position.y = 0.78;
    g.add(rimStripe);

    // Dynamic 512x512 milk -> creamy thick set dahi texture (smooth ivory + natural creamy folds & subtle whey sheen)
    var dahiCanvas = document.createElement('canvas');
    dahiCanvas.width = 512; dahiCanvas.height = 512;
    var dahiTex = new THREE.CanvasTexture(dahiCanvas);
    setSRGB(dahiTex);
    dahiTex.anisotropy = 4;

    var lastDahiPaint = -1;
    function paintDahi(u) {
      var q = Math.round(u * 25);
      if (q === lastDahiPaint) return;
      lastDahiPaint = q;
      var ctx = dahiCanvas.getContext('2d');

      // Base creamy white milk -> rich warm-ivory thick set dahi
      var rg = ctx.createRadialGradient(256, 256, 18, 256, 256, 256);
      rg.addColorStop(0.0, 'rgb(' + Math.round(lerp(255, 252, u)) + ',' + Math.round(lerp(255, 249, u)) + ',' + Math.round(lerp(255, 236, u)) + ')');
      rg.addColorStop(0.72, 'rgb(' + Math.round(lerp(252, 246, u)) + ',' + Math.round(lerp(253, 241, u)) + ',' + Math.round(lerp(255, 224, u)) + ')');
      rg.addColorStop(1.0, 'rgb(' + Math.round(lerp(240, 230, u)) + ',' + Math.round(lerp(244, 224, u)) + ',' + Math.round(lerp(248, 204, u)) + ')');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, 512, 512);

      if (u > 0.08) {
        var a = LAB.clamp((u - 0.08) / 0.92, 0, 1);
        // Subtle natural creamy surface ripples & faint set-dahi fracture lines
        var rand = seeded(8842);
        for (var i = 0; i < 65; i++) {
          var cx = 80 + rand() * 352, cy = 80 + rand() * 352, cr = 18 + rand() * 44;
          var cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, cr);
          cg.addColorStop(0, i % 3 === 0 ? 'rgba(255,254,248,' + (0.28 * a).toFixed(2) + ')' : 'rgba(222,214,192,' + (0.18 * a).toFixed(2) + ')');
          cg.addColorStop(1, 'rgba(245,240,224,0)');
          ctx.fillStyle = cg;
          ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
        }
        // Subtle spoon-scoop indentation shading + pale whey tint near center-right
        var sg = ctx.createRadialGradient(290, 248, 10, 290, 248, 76);
        sg.addColorStop(0.0, 'rgba(224, 224, 194, ' + (0.42 * a).toFixed(2) + ')');
        sg.addColorStop(0.55, 'rgba(232, 228, 204, ' + (0.22 * a).toFixed(2) + ')');
        sg.addColorStop(1.0, 'rgba(245, 242, 228, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.ellipse(290, 248, 78, 56, -0.3, 0, Math.PI * 2); ctx.fill();

        // Thin bright creamy crest highlight on the scoop rim
        ctx.strokeStyle = 'rgba(255, 255, 252, ' + (0.58 * a).toFixed(2) + ')';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(286, 246, 62, 2.2, 4.1); ctx.stroke();
      }
      dahiTex.needsUpdate = true;
    }
    paintDahi(0);

    // Sculpted single-piece deformable creamy top surface (smooth flat milk -> gently scooped thick velvety dahi!)
    var dahiGeo = new THREE.CylinderGeometry(0.835, 0.76, 0.50, 44, 1, false);
    // Replace top cap with a subdivided circular disc so we can smoothly sculpt a realistic set-curd contour & scoop!
    var bodyCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.835, 0.76, 0.48, 44, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.45 })
    );
    bodyCyl.position.y = 0.42;
    g.add(bodyCyl);

    var topDiscGeo = new THREE.CircleGeometry(0.835, 48);
    // Subdivide radial rings manually for smooth organic curd topography (no floating bubbles!)
    var rings = 12, segs = 40;
    var verts = [], uvs = [], idxs = [], baseYs = [];
    for (var r = 0; r <= rings; r++) {
      var rf = r / rings;
      for (var s = 0; s <= segs; s++) {
        var ang = (s / segs) * Math.PI * 2;
        var vx = Math.cos(ang) * 0.835 * rf;
        var vz = Math.sin(ang) * 0.835 * rf;
        verts.push(vx, 0, vz);
        uvs.push(0.5 + vx / 1.67, 0.5 + vz / 1.67);
        // Target set-dahi height profile: slight creamy meniscus cushion + smooth spoon scoop hollow at (0.14, -0.04)
        var dScoop = Math.hypot((vx - 0.14) / 0.30, (vz + 0.04) / 0.22);
        var scoopDip = dScoop < 1.0 ? -0.105 * Math.pow(Math.cos(dScoop * Math.PI * 0.5), 1.6) : 0;
        var creamyRipple = (Math.sin(vx * 6.5 + 0.4) * Math.cos(vz * 5.8 - 0.2) * 0.014 + Math.cos(rf * Math.PI * 2.2) * 0.010) * (1 - rf * 0.75);
        var rimCurl = rf > 0.82 ? -0.024 * ((rf - 0.82) / 0.18) : 0;
        baseYs.push(0.018 + creamyRipple + scoopDip + rimCurl);
      }
    }
    for (var r2 = 0; r2 < rings; r2++) {
      for (var s2 = 0; s2 < segs; s2++) {
        var a0 = r2 * (segs + 1) + s2;
        var a1 = a0 + 1;
        var b0 = a0 + (segs + 1);
        var b1 = b0 + 1;
        // Upward (+Y) counter-clockwise winding so top dahi surface faces the camera cleanly!
        idxs.push(a0, a1, b0, a1, b1, b0);
      }
    }
    var curdTopGeo = new THREE.BufferGeometry();
    curdTopGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    curdTopGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    curdTopGeo.setIndex(idxs);
    curdTopGeo.computeVertexNormals();

    var curdTopMat = new THREE.MeshStandardMaterial({
      map: dahiTex, roughness: 0.12, metalness: 0.03, side: THREE.DoubleSide
    });
    var curdTopMesh = new THREE.Mesh(curdTopGeo, curdTopMat);
    curdTopMesh.position.y = 0.66;
    curdTopMesh.receiveShadow = true;
    g.add(curdTopMesh);

    // Subtle glistening translucent pale-yellow whey pool nestled inside the spoon scoop hollow
    var wheyPoolMat = new THREE.MeshStandardMaterial({
      color: 0xf4f7de, roughness: 0.06, metalness: 0.08, transparent: true, opacity: 0.0
    });
    var wheyPool = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), wheyPoolMat);
    wheyPool.rotation.x = -Math.PI / 2;
    wheyPool.scale.set(1.15, 0.85, 1);
    wheyPool.position.set(0.14, 0.618, -0.04);
    g.add(wheyPool);

    // Stainless steel spoon resting cleanly beside bowl on a small porcelain rest
    var rest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
    );
    rest.position.set(1.36, 0.02, 0.15);
    g.add(rest);

    var steelMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.20, metalness: 0.88 });
    var spoonHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.86), steelMat);
    spoonHandle.position.set(1.36, 0.06, 0.35);
    spoonHandle.rotation.y = -0.18;
    spoonHandle.castShadow = true;
    g.add(spoonHandle);

    var spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), steelMat);
    spoonBowl.scale.set(0.85, 0.30, 1.25);
    spoonBowl.position.set(1.44, 0.06, -0.10);
    spoonBowl.castShadow = true;
    g.add(spoonBowl);

    var lastMorph = -1;
    return {
      id: 'curd',
      group: g,
      update: function (p) {
        var u = easeInOut(p);
        paintDahi(u);
        curdTopMat.roughness = lerp(0.08, 0.62, u);
        wheyPoolMat.opacity = LAB.clamp((u - 0.55) / 0.45, 0, 0.55);

        var mq = Math.round(u * 28);
        if (mq !== lastMorph) {
          lastMorph = mq;
          var posA = curdTopGeo.attributes.position;
          for (var k = 0; k < posA.count; k++) {
            posA.setY(k, baseYs[k] * u);
          }
          posA.needsUpdate = true;
          curdTopGeo.computeVertexNormals();
        }
      }
    };
  }

  /* ───────────────────────── Interaction & State Machine ───────────────────────── */
  function showApparatus(index) {
    apparatusList.forEach(function (a, i) {
      a.group.visible = (i === index);
      if (i === index) a.update(progress, 0.016, clockT, phase);
    });
    paintPlaque();
  }

  function setChoicesState(enabled, pickedChoice, correctType) {
    ['rev-btn-rev', 'rev-btn-irrev'].forEach(function (id) {
      var btn = LAB.$(id);
      var ch = btn.getAttribute('data-choice');
      btn.disabled = !enabled;
      btn.classList.remove('picked-ok', 'picked-wrong');
      if (pickedChoice) {
        if (ch === correctType) btn.classList.add('picked-ok');
        else if (ch === pickedChoice) btn.classList.add('picked-wrong');
      }
    });
  }

  function triggerPrimaryAction() {
    if (phase === 'initial') {
      phase = 'running';
      animT = 0;
      progress = 0;
      setChoicesState(false);
      updateUI();
      paintPlaque();
    } else if (phase === 'changed') {
      var item = ITEMS[idx];
      if (item.type === 'reversible') {
        phase = 'reversing';
        animT = 0;
      } else {
        phase = 'locked';
        lockedT = 0;
      }
      updateUI();
      paintPlaque();
    }
  }

  function pickChoice(choice) {
    if (phase !== 'tested') return;
    var item = ITEMS[idx];
    var ok = choice === item.type;
    results.push({ name: item.name, type: item.type, picked: choice, correct: ok });
    phase = 'classified';
    setChoicesState(false, choice, item.type);

    var fb = LAB.$('rev-feedback');
    var label = item.type === 'reversible' ? 'Reversible change' : 'Irreversible change';
    var art = item.type === 'reversible' ? 'a' : 'an';
    if (ok) {
      fb.textContent = '✓ Correct! ' + item.name + ' is ' + art + ' ' + label;
      fb.className = 'badge-fb ok';
    } else {
      fb.textContent = '✗ ' + item.name + ' is actually ' + art + ' ' + label;
      fb.className = 'badge-fb err';
    }
    updateUI();
    paintPlaque();
  }

  function nextItem() {
    if (idx >= ITEMS.length - 1) return;
    idx += 1;
    phase = 'initial';
    progress = 0;
    animT = 0;
    lockedT = 0;
    setChoicesState(false);
    var fb = LAB.$('rev-feedback');
    fb.textContent = 'Run change & try to reverse first';
    fb.className = 'badge-fb';
    showApparatus(idx);
    updateUI();
  }

  function resetAll() {
    idx = 0;
    phase = 'initial';
    progress = 0;
    animT = 0;
    lockedT = 0;
    results = [];
    setChoicesState(false);
    var fb = LAB.$('rev-feedback');
    fb.textContent = 'Run change & try to reverse first';
    fb.className = 'badge-fb';
    showApparatus(idx);
    updateUI();
  }

  function updateUI() {
    var item = ITEMS[idx];
    var isLast = idx >= ITEMS.length - 1;

    LAB.$('rev-cur').textContent = item.name + ' (' + (idx + 1) + ' / ' + ITEMS.length + ')';

    var stateText = 'Ready to run';
    if (phase === 'running')    stateText = 'Transforming…';
    else if (phase === 'changed')   stateText = 'Changed · ready to reverse';
    else if (phase === 'reversing') stateText = 'Reversing to original…';
    else if (phase === 'locked')    stateText = 'Locked — cannot reverse!';
    else if (phase === 'tested')    stateText = item.type === 'reversible' ? 'Reversed cleanly!' : 'Cannot reverse!';
    else if (phase === 'classified') stateText = 'Classified ✓';
    LAB.$('rev-state').textContent = stateText;

    var correctCount = results.filter(function (r) { return r.correct; }).length;
    LAB.$('rev-score').textContent = correctCount + ' / ' + ITEMS.length;

    // Primary button switches cleanly: Run change → Try to reverse → Tested
    var actBtn = LAB.$('rev-action');
    if (phase === 'initial') {
      actBtn.textContent = 'Run change (' + item.runVerb + ')';
      actBtn.disabled = false;
    } else if (phase === 'running') {
      actBtn.textContent = 'Running change…';
      actBtn.disabled = true;
    } else if (phase === 'changed') {
      actBtn.textContent = 'Try to reverse (' + item.revVerb + ')';
      actBtn.disabled = false;
    } else if (phase === 'reversing') {
      actBtn.textContent = 'Reversing change…';
      actBtn.disabled = true;
    } else if (phase === 'locked') {
      actBtn.textContent = 'Cannot reverse…';
      actBtn.disabled = true;
    } else if (phase === 'tested') {
      actBtn.textContent = 'Tested — classify below';
      actBtn.disabled = true;
    } else {
      actBtn.textContent = 'Change classified ✓';
      actBtn.disabled = true;
    }

    // CRITICAL RULE: On the final (8th) item, disable AND hide Next change and span Start over full-width
    var nextBtn = LAB.$('rev-next');
    var navRow  = LAB.$('rev-nav-row');
    nextBtn.disabled = isLast;
    nextBtn.hidden   = isLast;
    navRow.classList.toggle('single', isLast);

    // Step indicator
    var stepDone = 0;
    if (phase === 'changed' || phase === 'reversing' || phase === 'locked') stepDone = 1;
    else if (phase === 'tested') stepDone = 2;
    else if (phase === 'classified') stepDone = (results.length >= ITEMS.length) ? 3 : 2;
    LAB.steps('rev-steps', stepDone);

    // Recorded classification table
    var tbl = LAB.$('rev-table');
    if (!results.length) {
      tbl.innerHTML = '<span class="sub">No changes classified yet.</span>';
    } else {
      var rows = results.slice(-8).reverse().map(function (r) {
        var cls = r.type === 'reversible' ? 'tag-rev' : 'tag-irrev';
        var txt = r.type === 'reversible' ? 'Reversible' : 'Irreversible';
        var mark = r.correct ? '✓' : '✗';
        return '<tr><td>' + r.name + '</td><td class="' + cls + '">' + txt + ' ' + mark + '</td></tr>';
      }).join('');
      tbl.innerHTML = '<table><thead><tr><th>Change</th><th>Result</th></tr></thead><tbody>' + rows + '</tbody></table>';
    }

    // Dynamic explanation
    var explain = '';
    if (phase === 'initial' || phase === 'running') {
      explain = item.beforeNote;
    } else if (phase === 'changed' || phase === 'reversing' || phase === 'locked') {
      explain = item.changedNote;
    } else if (phase === 'tested') {
      explain = item.resultNote + ' Pick <b>Reversible change</b> or <b>Irreversible change</b> in the dock below the 3D scene!';
    } else {
      var tag = item.type === 'reversible' ? 'Reversible change' : 'Irreversible change';
      var art = item.type === 'reversible' ? 'a' : 'an';
      if (isLast) {
        explain = '<b>' + item.name + '</b> is ' + art + ' <b>' + tag + '</b> (' + item.clue + '). You completed all <b>' + ITEMS.length + ' changes</b> with <b>' + correctCount + ' / ' + ITEMS.length + '</b> correct — press <b>Start over</b> to practise again!';
      } else {
        explain = '<b>' + item.name + '</b> is ' + art + ' <b>' + tag + '</b> (' + item.clue + '). Press <b>Next change</b> to place the next apparatus on the porcelain pedestal.';
      }
    }
    LAB.$('rev-explain').innerHTML = explain;
  }

  /* ───────────────────────── Camera, Raycasting & Pointer Controls ───────────────────────── */
  function updateCamera(dt) {
    var k = Math.min(1, dt * 11);
    cam.theta  += (cam.tTheta  - cam.theta)  * k;
    cam.phi    += (cam.tPhi    - cam.phi)    * k;
    cam.radius += (cam.tRadius - cam.radius) * k;
    cam.ty     += (cam.tTy     - cam.ty)     * k;

    targetVec.set(0, cam.ty, 0);
    var sp = Math.sin(cam.phi);
    camera.position.set(
      targetVec.x + cam.radius * sp * Math.sin(cam.theta),
      targetVec.y + cam.radius * Math.cos(cam.phi),
      targetVec.z + cam.radius * sp * Math.cos(cam.theta)
    );
    camera.lookAt(targetVec);
  }

  function resetCamera() {
    cam.tTheta = DEFAULT_CAM.theta;
    cam.tPhi = DEFAULT_CAM.phi;
    cam.tRadius = DEFAULT_CAM.radius;
    cam.tTy = DEFAULT_CAM.ty;
  }

  function hitTestsSpecimen(clientX, clientY) {
    if (!canvas3d || !camera || !specimenAnchor) return false;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    var cur = apparatusList[idx];
    return cur ? raycaster.intersectObject(cur.group, true).length > 0 : false;
  }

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

  function init3D() {
    if (initialized3D) return;
    initialized3D = true;

    canvas3d = LAB.$('c-lab3d');
    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeaf0f7);
    scene.fog = new THREE.Fog(0xeaf0f7, 17, 32);

    camera = new THREE.PerspectiveCamera(38, 1.35, 0.5, 60);

    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 0.94));

    var keyLight = new THREE.DirectionalLight(0xfffaf2, 1.06);
    keyLight.position.set(4.5, 9.2, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
    fillLight.position.set(-5.5, 5.0, 4.0);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xffffff, 0.30);
    rimLight.position.set(0, 6.0, -5.0);
    scene.add(rimLight);

    sharedTextures.wood    = loadTexturePair('textures/wood-albedo.jpg',    makeFallbackWood,    1, 1);
    sharedTextures.ceramic = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    sharedTextures.wall    = loadTexturePair('textures/wall-albedo.jpg',    makeFallbackWall,    4, 2);
    sharedTextures.paper   = loadTexturePair('textures/paper-albedo.jpg',   makeFallbackPaper,   1, 1);

    scene.add(buildStudioBackdrop(sharedTextures.wall));
    scene.add(buildWoodenTable(sharedTextures.wood));

    pedestalGroup = buildPorcelainPedestal(sharedTextures.ceramic);
    scene.add(pedestalGroup);

    specimenAnchor = new THREE.Group();
    specimenAnchor.position.y = PEDESTAL_TOP;
    scene.add(specimenAnchor);

    apparatusList = [
      buildWaxApparatus(),
      buildRubberApparatus(),
      buildBalloonApparatus(),
      buildWaterApparatus(),
      buildPaperApparatus(sharedTextures.paper),
      buildEggApparatus(),
      buildRotiApparatus(),
      buildCurdApparatus(sharedTextures.ceramic)
    ];
    apparatusList.forEach(function (a) {
      a.group.visible = false;
      specimenAnchor.add(a.group);
    });

    showApparatus(0);

    canvas3d.addEventListener('pointerdown', function (ev) {
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      canvas3d.setPointerCapture(ev.pointerId);
      var ids = Object.keys(activePointers);
      if (ids.length === 2) {
        pointerMode = 'pinch';
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        pinchDist0 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        return;
      }
      downPos.x = lastPtr.x = ev.clientX;
      downPos.y = lastPtr.y = ev.clientY;
      pointerMode = hitTestsSpecimen(ev.clientX, ev.clientY) ? 'hitCandidate' : 'orbit';
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (activePointers[ev.pointerId]) activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(activePointers);
      if (pointerMode === 'pinch' && ids.length === 2) {
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        var d = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (pinchDist0 > 0) {
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 4.6, 13.0);
          pinchDist0 = d;
        }
        return;
      }
      if (pointerMode === 'hitCandidate' && Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) >= 8) {
        pointerMode = 'orbit';
      }
      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX;
        lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.65, 1.65);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0068,  0.38, 1.38);
      } else if (!pointerMode) {
        var canClick = (phase === 'initial' || phase === 'changed');
        hoverApparatus = canClick && hitTestsSpecimen(ev.clientX, ev.clientY);
        canvas3d.style.cursor = hoverApparatus ? 'pointer' : 'grab';
      }
    });

    function endPtr(ev) {
      var wasClick = pointerMode === 'hitCandidate' &&
        Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) < 8;
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;
      if (wasClick) triggerPrimaryAction();
    }
    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoverApparatus = false; canvas3d.style.cursor = 'grab'; }
    });

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 4.6, 13.0);
    }, { passive: false });

    LAB.$('btn-reset-view').addEventListener('click', resetCamera);

    if (window.ResizeObserver) new ResizeObserver(resize3D).observe(canvas3d);
    else window.addEventListener('resize', resize3D);
    resize3D();
    updateCamera(1);
  }

  /* ───────────────────────── Per-Frame Loop ───────────────────────── */
  function step3D(dt) {
    if (!initialized3D || !renderer) return;
    clockT += dt;

    var cur = apparatusList[idx];

    if (phase === 'running') {
      animT += dt;
      var runDur = 1.65;
      progress = LAB.clamp(animT / runDur, 0, 1);
      if (progress >= 1) {
        phase = 'changed';
        var fb = LAB.$('rev-feedback');
        fb.textContent = 'Now press Try to reverse!';
        fb.className = 'badge-fb';
        updateUI();
        paintPlaque();
      }
    } else if (phase === 'reversing') {
      animT += dt;
      var revDur = 1.55;
      progress = LAB.clamp(1 - animT / revDur, 0, 1);
      if (progress <= 0) {
        phase = 'tested';
        setChoicesState(true);
        var fb2 = LAB.$('rev-feedback');
        fb2.textContent = 'Reversed! Classify ' + ITEMS[idx].name + ' below';
        fb2.className = 'badge-fb ok';
        updateUI();
        paintPlaque();
      }
    } else if (phase === 'locked') {
      lockedT += dt;
      var lockDur = 0.72;
      var decay = 1 - LAB.clamp(lockedT / lockDur, 0, 1);
      specimenAnchor.position.x = Math.sin(lockedT * 42) * 0.14 * decay;
      if (lockedT >= lockDur) {
        specimenAnchor.position.x = 0;
        phase = 'tested';
        setChoicesState(true);
        var fb3 = LAB.$('rev-feedback');
        fb3.textContent = 'Locked! Cannot reverse — classify below';
        fb3.className = 'badge-fb err';
        updateUI();
        paintPlaque();
      }
    } else {
      specimenAnchor.position.x = 0;
    }

    if (cur) cur.update(progress, dt, clockT, phase);

    // Pedestal status halo feedback
    var ringTarget = 0;
    if (phase === 'locked') {
      statusRingMat.color.setHex(0xef4444);
      ringTarget = 0.85;
    } else if (phase === 'reversing') {
      statusRingMat.color.setHex(0x10b981);
      ringTarget = 0.65;
    } else if (hoverApparatus && (phase === 'initial' || phase === 'changed')) {
      statusRingMat.color.setHex(0xffc20e);
      ringTarget = 0.52;
    } else if (phase === 'tested') {
      statusRingMat.color.setHex(ITEMS[idx].type === 'reversible' ? 0x10b981 : 0xef4444);
      ringTarget = 0.35;
    }
    statusRingMat.opacity += (ringTarget - statusRingMat.opacity) * Math.min(1, dt * 10);

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  LAB.register('reversible', {
    init: function () {
      init3D();
      LAB.$('rev-action').addEventListener('click', triggerPrimaryAction);
      LAB.$('rev-next').addEventListener('click', nextItem);
      LAB.$('rev-reset').addEventListener('click', resetAll);

      ['rev-btn-rev', 'rev-btn-irrev'].forEach(function (id) {
        var btn = LAB.$(id);
        btn.addEventListener('click', function () {
          pickChoice(btn.getAttribute('data-choice'));
        });
      });

      updateUI();
    },
    frame: function (dt) { step3D(dt); },
    show: function () { resize3D(); }
  });
})();
