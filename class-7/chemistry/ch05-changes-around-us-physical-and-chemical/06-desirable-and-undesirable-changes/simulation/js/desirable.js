/* Activity 5.6: Desirable and Undesirable Changes — Rotating 3D Exhibition Turntable Showcase
 * Class 7 Chemistry · Chapter 5 (Changes Around Us: Physical and Chemical)
 * Polished rotating 3D exhibition pedestal on warm oak wooden lab bench showcasing 8 NCERT changes.
 */
(function () {
  var ITEMS = [
    {
      id: 'mango',
      name: 'Ripening of Mangoes',
      short: 'RIPENING MANGOES',
      type: 'desirable',
      beforeNote: 'Three firm, sour, unripe green mangoes rest in a woven fruit dish. Press <b>Observe change (Before → After)</b> (or click the 3D showcase) to watch them ripen.',
      afterNote: 'The hard green mangoes ripened smoothly into sweet, juicy, fragrant golden-orange fruit ready to eat! Is this change helpful or harmful to us?',
      clue: 'Turns sour raw mangoes into sweet, tasty, nutritious fruit'
    },
    {
      id: 'curd',
      name: 'Setting Milk into Curd',
      short: 'MILK INTO CURD',
      type: 'desirable',
      beforeNote: 'Warm milk with a tiny spoon of starter sits inside an earthen terracotta bowl. Press <b>Observe change (Before → After)</b> to let it set overnight.',
      afterNote: 'Beneficial bacteria gently set the warm milk into thick, creamy, probiotic-rich curd that aids digestion! Classify this change below.',
      clue: 'Produces wholesome, easy-to-digest nutritious curd'
    },
    {
      id: 'bread',
      name: 'Baking Bread Loaf',
      short: 'BAKING BREAD',
      type: 'desirable',
      beforeNote: 'Soft, pale raw bread dough rests inside a steel baking tin. Press <b>Observe change (Before → After)</b> to bake it in the oven.',
      afterNote: 'Oven heat made the dough rise tall and fluffy and baked a crisp, aromatic golden-brown bread loaf! Is this change desirable or undesirable?',
      clue: 'Turns raw dough into soft, warm, edible baked bread'
    },
    {
      id: 'compost',
      name: 'Composting Kitchen Scraps',
      short: 'COMPOSTING SCRAPS',
      type: 'desirable',
      beforeNote: 'Fruit peels and vegetable leaves lie atop soil inside a wooden compost box. Press <b>Observe change (Before → After)</b> to watch natural decomposition.',
      afterNote: 'Kitchen waste broke down cleanly into rich, dark, nutrient-packed compost soil — nourishing a healthy green seedling! Classify this change below.',
      clue: 'Recycles organic waste into fertile natural manure for plants'
    },
    {
      id: 'mould',
      name: 'Moulding of Bread Slice',
      short: 'MOULDY BREAD',
      type: 'undesirable',
      beforeNote: 'A fresh, soft slice of bread sits exposed on a plate in warm, humid air. Press <b>Observe change (Before → After)</b> to see what happens after several days.',
      afterNote: 'Fuzzy greenish-grey fungus (mould) colonies spread across the bread slice, making it unsafe and inedible! Classify this change below.',
      clue: 'Spoils food with harmful mould and wastes nutrition'
    },
    {
      id: 'rust',
      name: 'Rusting of Iron Wrench',
      short: 'RUSTING IRON',
      type: 'undesirable',
      beforeNote: 'A gleaming, strong steel workshop spanner sits exposed to damp air and moisture. Press <b>Observe change (Before → After)</b> to see corrosion over time.',
      afterNote: 'Moisture and oxygen reacted with iron to form flaky reddish-brown rust, weakening and damaging the tool! Is this change helpful or harmful?',
      clue: 'Corrodes and weakens iron tools, bridges, and vehicles'
    },
    {
      id: 'apple',
      name: 'Rotting of Cut Apple',
      short: 'ROTTING APPLE',
      type: 'undesirable',
      beforeNote: 'Two crisp, freshly sliced cream-white apple halves sit uncovered on a wooden board. Press <b>Observe change (Before → After)</b> to observe spoilage.',
      afterNote: 'The fresh apple halves shrivelled and decayed into dark, mushy, foul-smelling brown rot attracting fruit flies! Classify this change below.',
      clue: 'Decays fresh fruit and makes it unfit to eat'
    },
    {
      id: 'milkspoil',
      name: 'Spoiling of Leftover Milk',
      short: 'SPOILED MILK',
      type: 'undesirable',
      beforeNote: 'Fresh creamy white milk is left unrefrigerated in a glass jug on a hot afternoon. Press <b>Observe change (Before → After)</b> to see what happens.',
      afterNote: 'Unwanted microbes soured the milk, separating it into foul-smelling yellowish whey and spoiled clumps! Classify this change below.',
      clue: 'Sours fresh milk unintentionally and ruins it for drinking'
    }
  ];

  // World constants matching Class 6/7 wooden lab bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;
  var PLATTER_TOP = 0.34;

  // State
  var idx = 0;
  var phase = 'before'; // 'before' | 'animating' | 'observed' | 'classified'
  var progress = 0;     // 0 = Before, 1 = After
  var animT = 0;
  var clockT = 0;
  var turntableAngle = 0;
  var results = [];     // { name, type, picked, correct }

  // 3D references
  var initialized3D = false;
  var canvas3d, renderer, scene, camera;
  var turntableBase, platterGroup, plaqueCanvas, plaqueTex, statusRingMat;
  var specimenList = []; // { id, group, update(p, dt, time) }
  var hoverShowcase = false;

  // Orbit camera
  var DEFAULT_CAM = { theta: 0.24, phi: 1.05, radius: 7.9, ty: 1.04 };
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
    var rand = seeded(5062026);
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
    var rand = seeded(50633);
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

  function makeFallbackSoil(ctx, w, h) {
    ctx.fillStyle = '#4e3524';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(50677);
    for (var i = 0; i < 800; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(30,18,10,0.28)' : 'rgba(116,84,56,0.22)';
      ctx.fillRect(rand() * w, rand() * h, 4 + rand() * 6, 4 + rand() * 6);
    }
  }

  function makeFallbackGrass(ctx, w, h) {
    ctx.fillStyle = '#3f8a36';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(50688);
    for (var i = 0; i < 400; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(28,82,24,0.25)' : 'rgba(112,188,78,0.22)';
      ctx.fillRect(rand() * w, rand() * h, 3, 14);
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

  /* ───────────────────────── Studio Room, Oak Bench & Rotating Exhibition Turntable ───────────────────────── */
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

  function buildExhibitionTurntable(ceramicPair) {
    turntableBase = new THREE.Group();

    var navyMat    = new THREE.MeshStandardMaterial({ color: 0x0b2545, roughness: 0.36, metalness: 0.32 });
    var brassMat   = new THREE.MeshStandardMaterial({ color: 0xdba83c, roughness: 0.24, metalness: 0.84 });
    var ceramicMat = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo, bumpMap: ceramicPair.bump, bumpScale: 0.004,
      color: 0xf8fafc, roughness: 0.22, metalness: 0.05
    });

    // Stationary stepped navy museum plinth (y = 0 to 0.20)
    var plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.26, 2.40, 0.20, 56), navyMat);
    plinth.position.y = 0.10;
    plinth.castShadow = true; plinth.receiveShadow = true;
    turntableBase.add(plinth);

    // Brass bearing groove collar
    var collar = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.036, 14, 64), brassMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.20;
    turntableBase.add(collar);

    // Tall, crisp angled lectern nameplate matching Labs 2-5 high-contrast style
    plaqueCanvas = document.createElement('canvas');
    plaqueCanvas.width = 768; plaqueCanvas.height = 192;
    plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
    setSRGB(plaqueTex);
    plaqueTex.anisotropy = 4;

    var plaqueBacking = new THREE.Mesh(
      new THREE.BoxGeometry(2.44, 0.56, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0b1c32, roughness: 0.55, metalness: 0.12 })
    );
    plaqueBacking.position.set(0, 0.24, 2.66);
    plaqueBacking.rotation.x = -0.64;
    plaqueBacking.castShadow = true;
    plaqueBacking.receiveShadow = true;
    turntableBase.add(plaqueBacking);

    var plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.36, 0.50),
      new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35 })
    );
    plaqueFace.position.set(0, 0, 0.044);
    plaqueBacking.add(plaqueFace);

    // Rotating porcelain exhibition platter (y = 0.20 to 0.34)
    platterGroup = new THREE.Group();
    platterGroup.position.y = 0;
    turntableBase.add(platterGroup);

    var platter = new THREE.Mesh(new THREE.CylinderGeometry(2.08, 2.14, 0.14, 56), ceramicMat);
    platter.position.y = 0.27;
    platter.castShadow = true; platter.receiveShadow = true;
    platterGroup.add(platter);

    // Subtle brass rim accent around rotating platter edge
    var rim = new THREE.Mesh(new THREE.TorusGeometry(2.06, 0.02, 10, 64), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = PLATTER_TOP - 0.008;
    platterGroup.add(rim);

    // Status glow ring flush on top of platter (y = 0.344)
    statusRingMat = new THREE.MeshBasicMaterial({
      color: 0xffc20e, transparent: true, opacity: 0.0, side: THREE.DoubleSide
    });
    var statusRing = new THREE.Mesh(new THREE.RingGeometry(1.90, 2.00, 64), statusRingMat);
    statusRing.rotation.x = -Math.PI / 2;
    statusRing.position.y = PLATTER_TOP + 0.004;
    platterGroup.add(statusRing);

    return turntableBase;
  }

  function makeSoftWispTexture(r, g, b) {
    var c = document.createElement('canvas');
    c.width = 160; c.height = 160;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 160, 160);
    [
      { x: 80, y: 80, rad: 64, a: 0.42 },
      { x: 62, y: 74, rad: 44, a: 0.28 },
      { x: 98, y: 78, rad: 42, a: 0.26 },
      { x: 80, y: 62, rad: 40, a: 0.24 }
    ].forEach(function (lb) {
      var gr = ctx.createRadialGradient(lb.x, lb.y, 0, lb.x, lb.y, lb.rad);
      gr.addColorStop(0.0, 'rgba(' + r + ',' + g + ',' + b + ',' + lb.a + ')');
      gr.addColorStop(0.55, 'rgba(' + r + ',' + g + ',' + b + ',' + (lb.a * 0.45).toFixed(3) + ')');
      gr.addColorStop(1.0, 'rgba(' + r + ',' + g + ',' + b + ',0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(lb.x, lb.y, lb.rad, 0, Math.PI * 2); ctx.fill();
    });
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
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
    ctx.font = '800 46px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.short, w * 0.5, h * 0.38);

    var sub = 'BEFORE · EXHIBIT ' + (idx + 1) + ' OF ' + ITEMS.length;
    var col = '#93c5fd';
    if (phase === 'animating') {
      sub = 'OBSERVING BEFORE → AFTER…';
      col = '#fde047';
    } else if (phase === 'observed' || phase === 'classified') {
      sub = 'AFTER CHANGE · CLASSIFY BELOW';
      col = '#6ee7b7';
    }
    ctx.fillStyle = col;
    ctx.font = '700 26px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(sub, w * 0.5, h * 0.74);
    plaqueTex.needsUpdate = true;
  }

  /* ───────────────────────── 8 Detailed 3D Real-World Exhibit Builders ───────────────────────── */

  // 1. Ripening of Mangoes (desirable)
  function buildMangoExhibit(grassPair) {
    var g = new THREE.Group();

    // Shallow ceramic fruit dish (y = 0 to 0.22)
    var dishPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.95, 0.0),
      new THREE.Vector2(1.36, 0.24),
      new THREE.Vector2(1.28, 0.26),
      new THREE.Vector2(0.88, 0.08),
      new THREE.Vector2(0.001, 0.08)
    ];
    var dish = new THREE.Mesh(
      new THREE.LatheGeometry(dishPts, 40),
      new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.42, metalness: 0.03 })
    );
    dish.castShadow = true; dish.receiveShadow = true;
    g.add(dish);

    // Dynamic mango skin canvas texture (green → golden-orange with rosy blush)
    var mangoCanvas = document.createElement('canvas');
    mangoCanvas.width = 256; mangoCanvas.height = 256;
    var mangoTex = new THREE.CanvasTexture(mangoCanvas);
    setSRGB(mangoTex);
    var lastPaint = -1;
    function paintMango(u) {
      var q = Math.round(u * 30);
      if (q === lastPaint) return;
      lastPaint = q;
      var ctx = mangoCanvas.getContext('2d');
      var r = Math.round(lerp(72, 245, u));
      var gr = Math.round(lerp(148, 166, u));
      var b = Math.round(lerp(52, 18, u));
      ctx.fillStyle = 'rgb(' + r + ',' + gr + ',' + b + ')';
      ctx.fillRect(0, 0, 256, 256);

      // Rosy warm blush on ripe cheek
      if (u > 0.35) {
        var blush = LAB.clamp((u - 0.35) / 0.65, 0, 1);
        var grad = ctx.createRadialGradient(132, 96, 8, 132, 96, 98);
        grad.addColorStop(0, 'rgba(225, 58, 36, ' + (blush * 0.72).toFixed(2) + ')');
        grad.addColorStop(0.6, 'rgba(242, 118, 28, ' + (blush * 0.38).toFixed(2) + ')');
        grad.addColorStop(1, 'rgba(245, 166, 18, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
      }
      mangoTex.needsUpdate = true;
    }
    paintMango(0);

    var mangoMat = new THREE.MeshStandardMaterial({ map: mangoTex, roughness: 0.42, metalness: 0.04 });
    var stemMat  = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.85 });
    var leafMat  = new THREE.MeshStandardMaterial({ map: grassPair.albedo, color: 0x4d9c44, roughness: 0.55, side: THREE.DoubleSide });

    // Three plump mangoes arranged nicely without overlapping
    var configs = [
      { pos: [-0.48, 0.42,  0.22], rot: [0.22,  0.50,  0.42], sc: 1.02 },
      { pos: [ 0.50, 0.42,  0.18], rot: [0.18, -0.75, -0.45], sc: 0.98 },
      { pos: [ 0.02, 0.48, -0.38], rot: [-0.28, 0.15,  0.18], sc: 1.04 }
    ];
    var mangoes = [];
    configs.forEach(function (cfg) {
      var mg = new THREE.Group();
      mg.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      mg.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);

      var body = new THREE.Mesh(new THREE.SphereGeometry(0.38, 28, 22), mangoMat);
      body.scale.set(0.86, 1.24, 0.80);
      body.castShadow = true; body.receiveShadow = true;
      mg.add(body);

      var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.14, 10), stemMat);
      stem.position.y = 0.48;
      mg.add(stem);

      mg.userData = { baseSc: cfg.sc };
      g.add(mg);
      mangoes.push(mg);
    });

    // Two fresh mango leaves tucked cleanly on the dish edge
    for (var l = 0; l < 2; l++) {
      var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), leafMat);
      leaf.scale.set(0.55, 0.06, 1.45);
      leaf.position.set(l === 0 ? -0.94 : 0.92, 0.25, l === 0 ? -0.44 : -0.36);
      leaf.rotation.set(0.24, l === 0 ? 0.65 : -0.72, l === 0 ? 0.25 : -0.25);
      g.add(leaf);
    }

    return {
      id: 'mango',
      group: g,
      update: function (p) {
        var u = easeInOut(p);
        paintMango(u);
        mangoMat.roughness = lerp(0.58, 0.28, u);
        mangoes.forEach(function (mg) {
          var s = mg.userData.baseSc * lerp(0.95, 1.07, u);
          mg.scale.set(s, s, s);
        });
      }
    };
  }

  // 2. Setting Milk into Curd (desirable)
  function buildClayCurdExhibit() {
    var g = new THREE.Group();

    // Woven circular coaster mat (y = 0 to 0.04)
    var coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.15, 0.04, 36),
      new THREE.MeshStandardMaterial({ color: 0xc99c66, roughness: 0.88 })
    );
    coaster.position.y = 0.02;
    coaster.receiveShadow = true;
    g.add(coaster);

    // Traditional terracotta earthen clay bowl (matka/kulhad bowl, y = 0.04 to 0.96)
    var clayPts = [
      new THREE.Vector2(0.001, 0.04),
      new THREE.Vector2(0.64, 0.04),
      new THREE.Vector2(0.96, 0.36),
      new THREE.Vector2(1.02, 0.72),
      new THREE.Vector2(0.94, 0.94),
      new THREE.Vector2(0.87, 0.96),
      new THREE.Vector2(0.82, 0.88),
      new THREE.Vector2(0.86, 0.68),
      new THREE.Vector2(0.78, 0.34),
      new THREE.Vector2(0.54, 0.12),
      new THREE.Vector2(0.001, 0.12)
    ];
    var clayMat = new THREE.MeshStandardMaterial({ color: 0xb85d38, roughness: 0.84, metalness: 0.02 });
    var bowl = new THREE.Mesh(new THREE.LatheGeometry(clayPts, 44), clayMat);
    bowl.castShadow = true; bowl.receiveShadow = true;
    g.add(bowl);

    // Decorative cream clay rim ring
    var clayBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.97, 0.018, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0xf3d7b3, roughness: 0.8 })
    );
    clayBand.rotation.x = Math.PI / 2;
    clayBand.position.y = 0.84;
    g.add(clayBand);

    // Dynamic 512x512 warm milk -> velvety creamy set dahi with realistic spoon-cut scoop & pale whey gloss!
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
      var rg = ctx.createRadialGradient(256, 256, 18, 256, 256, 256);
      rg.addColorStop(0.0, 'rgb(' + Math.round(lerp(255, 252, u)) + ',' + Math.round(lerp(255, 249, u)) + ',' + Math.round(lerp(255, 234, u)) + ')');
      rg.addColorStop(0.72, 'rgb(' + Math.round(lerp(252, 246, u)) + ',' + Math.round(lerp(253, 241, u)) + ',' + Math.round(lerp(255, 222, u)) + ')');
      rg.addColorStop(1.0, 'rgb(' + Math.round(lerp(240, 230, u)) + ',' + Math.round(lerp(244, 224, u)) + ',' + Math.round(lerp(248, 202, u)) + ')');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, 512, 512);

      if (u > 0.08) {
        var a = LAB.clamp((u - 0.08) / 0.92, 0, 1);
        var rD = seeded(6022);
        for (var i = 0; i < 65; i++) {
          var cx = 80 + rD() * 352, cy = 80 + rD() * 352, cr = 18 + rD() * 44;
          var cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, cr);
          cg.addColorStop(0, i % 3 === 0 ? 'rgba(255,254,248,' + (0.28 * a).toFixed(2) + ')' : 'rgba(222,214,192,' + (0.18 * a).toFixed(2) + ')');
          cg.addColorStop(1, 'rgba(245,240,224,0)');
          ctx.fillStyle = cg;
          ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
        }
        var sg = ctx.createRadialGradient(290, 248, 10, 290, 248, 76);
        sg.addColorStop(0.0, 'rgba(224, 224, 194, ' + (0.42 * a).toFixed(2) + ')');
        sg.addColorStop(0.55, 'rgba(232, 228, 204, ' + (0.22 * a).toFixed(2) + ')');
        sg.addColorStop(1.0, 'rgba(245, 242, 228, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.ellipse(290, 248, 78, 56, -0.3, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 252, ' + (0.58 * a).toFixed(2) + ')';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(286, 246, 62, 2.2, 4.1); ctx.stroke();
      }
      dahiTex.needsUpdate = true;
    }
    paintDahi(0);

    var milkBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.835, 0.76, 0.56, 40, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.45 })
    );
    milkBody.position.y = 0.44;
    g.add(milkBody);

    // Subdivided sculpted circular curd top (upward +Y winding!) morphing from glossy liquid milk -> thick scooped dahi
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
        idxs.push(a0, a1, b0, a1, b1, b0);
      }
    }
    var curdTopGeo = new THREE.BufferGeometry();
    curdTopGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    curdTopGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    curdTopGeo.setIndex(idxs);
    curdTopGeo.computeVertexNormals();

    var curdTopMat = new THREE.MeshStandardMaterial({
      map: dahiTex, roughness: 0.10, metalness: 0.03, side: THREE.DoubleSide
    });
    var curdTopMesh = new THREE.Mesh(curdTopGeo, curdTopMat);
    curdTopMesh.position.y = 0.72;
    curdTopMesh.receiveShadow = true;
    g.add(curdTopMesh);

    // Subtle glistening translucent pale-yellow whey pool nestled inside the spoon scoop hollow
    var wheyPoolMat = new THREE.MeshStandardMaterial({
      color: 0xf4f7de, roughness: 0.06, metalness: 0.08, transparent: true, opacity: 0.0
    });
    var wheyPool = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), wheyPoolMat);
    wheyPool.rotation.x = -Math.PI / 2;
    wheyPool.scale.set(1.15, 0.85, 1);
    wheyPool.position.set(0.14, 0.678, -0.04);
    g.add(wheyPool);

    // Soft wispy warm-milk steam sprites (visible in Before state, fade as curd sets)
    var steamTex = makeSoftWispTexture(255, 255, 255);
    var steams = [];
    for (var s = 0; s < 5; s++) {
      var sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false }));
      sm.userData = { phase: s / 5, x: (s - 2) * 0.14, z: ((s % 2) - 0.5) * 0.14, rot: s * 1.1 };
      g.add(sm);
      steams.push(sm);
    }

    // Wooden spoon resting cleanly beside the coaster
    var woodSpoonMat = new THREE.MeshStandardMaterial({ color: 0xa46b3b, roughness: 0.66 });
    var spHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.92, 12), woodSpoonMat);
    spHandle.rotation.x = Math.PI / 2;
    spHandle.position.set(1.36, 0.055, 0.22);
    spHandle.castShadow = true;
    g.add(spHandle);
    var spHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), woodSpoonMat);
    spHead.scale.set(0.85, 0.32, 1.3);
    spHead.position.set(1.36, 0.055, -0.32);
    spHead.castShadow = true;
    g.add(spHead);

    var lastMorph = -1;
    return {
      id: 'curd',
      group: g,
      update: function (p, dt, time) {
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

        var warm = 1 - u;
        steams.forEach(function (sm) {
          var cyc = (time * 0.65 + sm.userData.phase) % 1;
          sm.position.set(sm.userData.x, 0.85 + cyc * 0.72, sm.userData.z);
          var sc = 0.26 + cyc * 0.42;
          sm.scale.set(sc, sc * 0.9, 1);
          sm.material.rotation = sm.userData.rot + cyc * 0.5;
          sm.material.opacity = Math.sin(cyc * Math.PI) * warm * 0.44;
        });
      }
    };
  }

  // 3. Baking Bread Loaf (desirable) — Nano Banana artisan bread crust + sculpted organic pillowy loaf!
  function buildBreadLoafExhibit() {
    var g = new THREE.Group();

    // Realistic brushed dark-gunmetal steel loaf pan with flared walls & rolled rim
    var tinMat = new THREE.MeshStandardMaterial({ color: 0x3b4859, roughness: 0.38, metalness: 0.76 });
    var tinW = 2.04, tinH = 0.64, tinD = 1.08, wall = 0.055;

    var tinBase = new THREE.Mesh(new THREE.BoxGeometry(tinW - 0.10, wall, tinD - 0.10), tinMat);
    tinBase.position.y = wall * 0.5;
    tinBase.castShadow = true; tinBase.receiveShadow = true;
    g.add(tinBase);

    var wallF = new THREE.Mesh(new THREE.BoxGeometry(tinW, tinH, wall), tinMat);
    wallF.position.set(0, tinH * 0.5, tinD * 0.5 - wall * 0.5);
    wallF.castShadow = true; wallF.receiveShadow = true;
    g.add(wallF);

    var wallB = new THREE.Mesh(new THREE.BoxGeometry(tinW, tinH, wall), tinMat);
    wallB.position.set(0, tinH * 0.5, -tinD * 0.5 + wall * 0.5);
    wallB.castShadow = true; wallB.receiveShadow = true;
    g.add(wallB);

    var wallL = new THREE.Mesh(new THREE.BoxGeometry(wall, tinH, tinD - wall * 2), tinMat);
    wallL.position.set(-tinW * 0.5 + wall * 0.5, tinH * 0.5, 0);
    wallL.castShadow = true; wallL.receiveShadow = true;
    g.add(wallL);

    var wallR = new THREE.Mesh(new THREE.BoxGeometry(wall, tinH, tinD - wall * 2), tinMat);
    wallR.position.set(tinW * 0.5 - wall * 0.5, tinH * 0.5, 0);
    wallR.castShadow = true; wallR.receiveShadow = true;
    g.add(wallR);

    // Sleek rolled metallic rim flange around top edge of pan
    var rimF = new THREE.Mesh(new THREE.BoxGeometry(tinW + 0.12, 0.04, 0.08), tinMat);
    rimF.position.set(0, tinH, tinD * 0.5); g.add(rimF);
    var rimB = new THREE.Mesh(new THREE.BoxGeometry(tinW + 0.12, 0.04, 0.08), tinMat);
    rimB.position.set(0, tinH, -tinD * 0.5); g.add(rimB);
    [-1, 1].forEach(function (sgn) {
      var lip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.042, tinD + 0.12), tinMat);
      lip.position.set(sgn * (tinW * 0.5 + 0.06), tinH, 0);
      lip.castShadow = true;
      g.add(lip);
    });

    // High-res 512x512 dynamic bread crust blending raw dough -> Nano Banana artisan baked crust!
    var loafCanvas = document.createElement('canvas');
    loafCanvas.width = 512; loafCanvas.height = 512;
    var loafTex = new THREE.CanvasTexture(loafCanvas);
    setSRGB(loafTex);
    loafTex.anisotropy = 4;

    var loafBumpCanvas = document.createElement('canvas');
    loafBumpCanvas.width = 256; loafBumpCanvas.height = 256;
    var loafBumpTex = new THREE.CanvasTexture(loafBumpCanvas);

    var breadImg = null;
    var lastLoafPaint = -1;
    function paintLoaf(u) {
      var q = Math.round(u * 28);
      if (q === lastLoafPaint) return;
      lastLoafPaint = q;
      var ctx = loafCanvas.getContext('2d');
      // Soft pale raw proofed bread dough
      ctx.fillStyle = '#f3e7ce';
      ctx.fillRect(0, 0, 512, 512);
      var r0 = seeded(6033);
      for (var d = 0; d < 280; d++) {
        ctx.fillStyle = d % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(204,178,136,0.14)';
        ctx.fillRect(r0() * 512, r0() * 512, 3, 3);
      }

      if (u > 0.02) {
        if (breadImg) {
          ctx.save();
          ctx.globalAlpha = LAB.clamp(u, 0, 1);
          ctx.drawImage(breadImg, 0, 0, 512, 512);
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = LAB.clamp(u, 0, 1);
          var g1 = ctx.createLinearGradient(0, 0, 0, 512);
          g1.addColorStop(0, '#9a4f1c');
          g1.addColorStop(0.5, '#c87a30');
          g1.addColorStop(1, '#dfa050');
          ctx.fillStyle = g1;
          ctx.fillRect(0, 0, 512, 512);
          ctx.restore();
        }
      }
      loafTex.needsUpdate = true;
    }

    var bImg = new Image();
    bImg.crossOrigin = 'anonymous';
    bImg.onload = function () {
      breadImg = bImg;
      var bctx = loafBumpCanvas.getContext('2d');
      bctx.filter = 'grayscale(100%) contrast(140%)';
      bctx.drawImage(bImg, 0, 0, 256, 256);
      bctx.filter = 'none';
      loafBumpTex.needsUpdate = true;
      lastLoafPaint = -1;
      paintLoaf(easeInOut(progress));
    };
    bImg.src = 'textures/bread-albedo.jpg';
    paintLoaf(0);

    // Sculpted organic pillowy artisan loaf geometry (superellipsoid crown + gently flared mushroom overhang + score ridges!)
    var loafGeo = new THREE.SphereGeometry(1, 44, 28);
    var lp = loafGeo.attributes.position;
    var luv = loafGeo.attributes.uv;
    for (var vi = 0; vi < lp.count; vi++) {
      var x = lp.getX(vi), y = lp.getY(vi), z = lp.getZ(vi);
      // Shape into plump loaf: flat snugly inside pan below y=0, soft rounded pillowy overhanging dome above y=0
      var lx = Math.sign(x) * Math.pow(Math.abs(x), 0.72) * 0.96;
      var lz = Math.sign(z) * Math.pow(Math.abs(z), 0.78) * 0.50;
      var ly;
      if (y < 0) {
        // Tapered lower body sitting inside pan
        lx *= 0.94;
        lz *= 0.92;
        ly = 0.42 + y * 0.40;
      } else {
        // Pillowy domed mushroom top rising naturally above pan rim with subtle diagonal baker's slashes
        var overhang = 1.0 + Math.sin(y * Math.PI) * 0.08;
        lx *= overhang;
        lz *= overhang;
        var diag1 = Math.exp(-Math.pow((lx + 0.45 - lz * 0.65) / 0.11, 2));
        var diag2 = Math.exp(-Math.pow((lx - 0.00 - lz * 0.65) / 0.11, 2));
        var diag3 = Math.exp(-Math.pow((lx - 0.45 - lz * 0.65) / 0.11, 2));
        var slashCrest = (diag1 + diag2 + diag3) * 0.032 * y;
        var organic = Math.sin(lx * 5.2 + lz * 4.1) * 0.015 * y;
        ly = 0.42 + Math.pow(y, 0.78) * 0.44 + slashCrest + organic;
      }
      lp.setXYZ(vi, lx, ly, lz);
      // Smooth dome-wrap UV projection: eliminates vertical crust streaking along loaf sides!
      var sideDrop = Math.max(0, 0.82 - ly) * 0.42;
      var uCoord = 0.5 + (lx / 2.24) * (1.0 - sideDrop * 0.35);
      var vCoord = 0.5 + (lz / 1.32) * (1.0 - sideDrop * 0.25) + Math.sign(lz || 1) * sideDrop * 0.28;
      luv.setXY(vi, LAB.clamp(uCoord, 0.03, 0.97), LAB.clamp(vCoord, 0.03, 0.97));
    }
    lp.needsUpdate = true;
    luv.needsUpdate = true;
    loafGeo.computeVertexNormals();

    var loafMat = new THREE.MeshStandardMaterial({
      map: loafTex, bumpMap: loafBumpTex, bumpScale: 0.022, roughness: 0.84, metalness: 0.01
    });
    var loafMesh = new THREE.Mesh(loafGeo, loafMat);
    loafMesh.position.y = 0.06;
    loafMesh.castShadow = true; loafMesh.receiveShadow = true;
    g.add(loafMesh);

    // Soft wispy warm baking aroma sprites (no solid cartoon balls!)
    var aromaTex = makeSoftWispTexture(255, 248, 232);
    var wisps = [];
    for (var s = 0; s < 7; s++) {
      var wMat = new THREE.SpriteMaterial({ map: aromaTex, transparent: true, opacity: 0, depthWrite: false });
      var wm = new THREE.Sprite(wMat);
      wm.userData = { phase: s / 7, x: (s - 3) * 0.22, rot: s * 0.9 };
      g.add(wm);
      wisps.push(wm);
    }

    return {
      id: 'bread',
      group: g,
      update: function (p, dt, time) {
        var u = easeInOut(p);
        paintLoaf(u);
        loafMat.bumpScale = lerp(0.005, 0.024, u);
        loafMesh.scale.set(lerp(0.95, 1.04, u), lerp(0.68, 1.24, u), lerp(0.94, 1.04, u));
        var aroma = LAB.clamp((u - 0.35) / 0.65, 0, 1);
        wisps.forEach(function (wm) {
          var cyc = (time * 0.58 + wm.userData.phase) % 1;
          wm.position.set(
            wm.userData.x + Math.sin(time * 1.6 + wm.userData.phase * 5) * 0.09,
            1.02 + cyc * 0.88,
            Math.cos(time * 1.4 + wm.userData.phase * 4) * 0.08
          );
          var sc = 0.32 + cyc * 0.52;
          wm.scale.set(sc, sc * 0.9, 1);
          wm.material.rotation = wm.userData.rot + cyc * 0.6;
          wm.material.opacity = Math.sin(cyc * Math.PI) * aroma * 0.48;
        });
      }
    };
  }

  // 4. Composting Kitchen Scraps (desirable) — uses soil-albedo.jpg & grass-albedo.jpg!
  function buildCompostExhibit(woodPair, soilPair, grassPair) {
    var g = new THREE.Group();

    var crateMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo, bumpMap: woodPair.bump, bumpScale: 0.01,
      color: 0xd4b28c, roughness: 0.78, metalness: 0.02
    });
    var size = 1.76, h = 0.78;

    // Corner posts
    var postGeo = new THREE.BoxGeometry(0.12, h, 0.12);
    var pOff = size * 0.5 - 0.06;
    [[-pOff, -pOff], [pOff, -pOff], [-pOff, pOff], [pOff, pOff]].forEach(function (pt) {
      var post = new THREE.Mesh(postGeo, crateMat);
      post.position.set(pt[0], h * 0.5, pt[1]);
      post.castShadow = true; post.receiveShadow = true;
      g.add(post);
    });

    // Bottom floor of crate
    var floor = new THREE.Mesh(new THREE.BoxGeometry(size, 0.06, size), crateMat);
    floor.position.y = 0.03;
    g.add(floor);

    // Ventilated horizontal wooden slats on all 4 sides
    [0.18, 0.42, 0.66].forEach(function (sy) {
      var slatFB = new THREE.BoxGeometry(size, 0.16, 0.05);
      var slatLR = new THREE.BoxGeometry(0.05, 0.16, size);
      [size * 0.5 - 0.025, -size * 0.5 + 0.025].forEach(function (z) {
        var m = new THREE.Mesh(slatFB, crateMat);
        m.position.set(0, sy, z);
        m.castShadow = true; m.receiveShadow = true;
        g.add(m);
      });
      [size * 0.5 - 0.025, -size * 0.5 + 0.025].forEach(function (x) {
        var m = new THREE.Mesh(slatLR, crateMat);
        m.position.set(x, sy, 0);
        m.castShadow = true; m.receiveShadow = true;
        g.add(m);
      });
    });

    // Soil bed mound using Nano Banana soil-albedo.jpg!
    var soilMat = new THREE.MeshStandardMaterial({
      map: soilPair.albedo, bumpMap: soilPair.bump, bumpScale: 0.024,
      color: 0xc2a282, roughness: 0.94, metalness: 0.01
    });
    var soilBox = new THREE.Mesh(new THREE.BoxGeometry(size - 0.14, 0.56, size - 0.14), soilMat);
    soilBox.position.y = 0.34;
    soilBox.receiveShadow = true;
    g.add(soilBox);

    var soilMound = new THREE.Mesh(new THREE.SphereGeometry(0.76, 24, 14), soilMat);
    soilMound.scale.set(1.06, 0.24, 1.06);
    soilMound.position.y = 0.62;
    soilMound.receiveShadow = true;
    g.add(soilMound);

    // Kitchen scraps resting atop soil in Before state (orange peels, banana peels, leafy greens, apple core)
    var scrapsGroup = new THREE.Group();
    scrapsGroup.position.y = 0.72;
    g.add(scrapsGroup);

    var orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 });
    var bananaMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.62 });
    var leafScrMat = new THREE.MeshStandardMaterial({ map: grassPair.albedo, color: 0x4ade80, roughness: 0.6 });
    var carrotMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 });

    // Orange peel arcs
    for (var o = 0; o < 3; o++) {
      var peel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 10, 18, Math.PI * 0.85), orangeMat);
      peel.position.set(-0.42 + o * 0.38, 0.06, -0.30 + (o % 2) * 0.52);
      peel.rotation.set(0.5 + o * 0.3, o * 1.1, 0.4);
      peel.castShadow = true;
      scrapsGroup.add(peel);
    }
    // Banana peel strips
    for (var b = 0; b < 2; b++) {
      var bp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.12), bananaMat);
      bp.position.set(0.32 - b * 0.58, 0.07, 0.28 - b * 0.44);
      bp.rotation.set(0.15, b * 1.2 + 0.4, 0.2);
      bp.castShadow = true;
      scrapsGroup.add(bp);
    }
    // Veggie leaves & carrot rounds
    for (var v = 0; v < 4; v++) {
      var vl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), leafScrMat);
      vl.scale.set(1.2, 0.14, 0.85);
      vl.position.set((v - 1.5) * 0.32, 0.05, ((v % 2) - 0.5) * 0.58);
      vl.rotation.y = v * 0.9;
      scrapsGroup.add(vl);
    }
    for (var c = 0; c < 3; c++) {
      var cr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 14), carrotMat);
      cr.position.set(-0.18 + c * 0.24, 0.06, 0.36 - (c % 2) * 0.22);
      scrapsGroup.add(cr);
    }

    // Vibrant green sprouting seedling growing right out of fertile compost in After state!
    var sproutGroup = new THREE.Group();
    sproutGroup.position.set(0, 0.72, 0);
    g.add(sproutGroup);

    var stemMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.46 });
    var sproutLeafMat = new THREE.MeshStandardMaterial({ map: grassPair.albedo, color: 0x4ade80, roughness: 0.42, side: THREE.DoubleSide });
    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.76, 12), stemMat);
    stem.position.y = 0.38;
    stem.castShadow = true;
    sproutGroup.add(stem);

    var leafSpecs = [
      { y: 0.46, ry: 0.3,  rz: -0.68, sc: 0.85 },
      { y: 0.50, ry: 3.4,  rz: -0.68, sc: 0.85 },
      { y: 0.72, ry: 1.7,  rz: -0.52, sc: 1.05 },
      { y: 0.74, ry: 4.85, rz: -0.52, sc: 1.05 }
    ];
    leafSpecs.forEach(function (ls) {
      var pivot = new THREE.Group();
      pivot.position.y = ls.y;
      pivot.rotation.y = ls.ry;
      var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24 * ls.sc, 14, 10), sproutLeafMat);
      leaf.scale.set(1.35, 0.14, 0.68);
      leaf.position.set(0.26 * ls.sc, 0.06, 0);
      leaf.rotation.z = 0.28;
      leaf.castShadow = true;
      pivot.add(leaf);
      sproutGroup.add(pivot);
    });

    var bud = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
    );
    bud.position.y = 0.80;
    sproutGroup.add(bud);

    return {
      id: 'compost',
      group: g,
      update: function (p, dt, time) {
        var u = easeInOut(p);
        // Scraps break down and sink into darkening, rich fertile compost humus
        var scRem = Math.max(0.001, 1 - u * 1.15);
        scrapsGroup.visible = u < 0.86;
        scrapsGroup.scale.set(scRem, scRem, scRem);
        scrapsGroup.position.y = lerp(0.72, 0.56, u);

        // Soil becomes rich, dark, nutrient-dense humus
        soilMat.color.setRGB(lerp(0.78, 0.44, u), lerp(0.65, 0.36, u), lerp(0.52, 0.28, u));

        // Healthy green seedling sprouts cleanly out of center
        var gr = LAB.clamp((u - 0.32) / 0.68, 0.001, 1);
        sproutGroup.visible = u > 0.32;
        sproutGroup.scale.set(gr, gr, gr);
        sproutGroup.rotation.z = Math.sin(time * 2.2) * 0.04 * gr;
      }
    };
  }

  // 5. Moulding of Bread Slice (undesirable)
  function buildMouldBreadExhibit(ceramicPair) {
    var g = new THREE.Group();

    // Glazed ceramic side plate (y = 0 to 0.12)
    var platePts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(1.06, 0.0),
      new THREE.Vector2(1.36, 0.12),
      new THREE.Vector2(1.28, 0.13),
      new THREE.Vector2(0.98, 0.05),
      new THREE.Vector2(0.001, 0.05)
    ];
    var plate = new THREE.Mesh(
      new THREE.LatheGeometry(platePts, 44),
      new THREE.MeshStandardMaterial({ map: ceramicPair.albedo, color: 0xf8fafc, roughness: 0.24, metalness: 0.05 })
    );
    plate.castShadow = true; plate.receiveShadow = true;
    g.add(plate);

    // Classic arched sandwich bread slice via ExtrudeGeometry
    var sh = new THREE.Shape();
    sh.moveTo(-0.74, -0.68);
    sh.lineTo( 0.74, -0.68);
    sh.lineTo( 0.74,  0.22);
    sh.bezierCurveTo( 0.90, 0.44,  0.76, 0.78,  0.00, 0.80);
    sh.bezierCurveTo(-0.76, 0.78, -0.90, 0.44, -0.74, 0.22);
    sh.closePath();

    var sliceGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3 });
    sliceGeo.rotateX(-Math.PI / 2);

    // Normalize UVs on face so dynamic mould canvas maps cleanly across top of slice
    var posAttr = sliceGeo.attributes.position;
    var uvAttr  = sliceGeo.attributes.uv;
    for (var i = 0; i < posAttr.count; i++) {
      var vx = posAttr.getX(i);
      var vz = posAttr.getZ(i);
      uvAttr.setXY(i, (vx + 0.92) / 1.84, (vz + 0.85) / 1.70);
    }
    uvAttr.needsUpdate = true;

    // Dynamic 512x512 bread crumb + organic miniature green & Penicillium blue-teal fungal colonies!
    var crumbCanvas = document.createElement('canvas');
    crumbCanvas.width = 512; crumbCanvas.height = 512;
    var crumbTex = new THREE.CanvasTexture(crumbCanvas);
    setSRGB(crumbTex);
    crumbTex.anisotropy = 4;

    // 26 small organic micro-colonies in a realistic mix of sage-green, forest-green, and Penicillium blue-teal!
    var randM = seeded(5588);
    var colonies = [];
    var colonyPalette = [
      { core: '36, 94, 62',   mid: '72, 134, 92'  }, // deep forest green
      { core: '32, 102, 118', mid: '74, 150, 166' }, // Penicillium blue-teal
      { core: '56, 118, 72',  mid: '104, 156, 108'}, // sage moss green
      { core: '42, 86, 112',  mid: '92, 136, 158' }  // dusty slate-blue mould
    ];
    for (var mc = 0; mc < 26; mc++) {
      var cx = 115 + randM() * 282;
      var cy = 105 + randM() * 292;
      colonies.push({
        x: cx, y: cy,
        r: 12 + randM() * 26,
        pal: colonyPalette[mc % colonyPalette.length],
        delay: randM() * 0.35
      });
    }

    var lastMould = -1;
    function paintBread(u) {
      var q = Math.round(u * 28);
      if (q === lastMould) return;
      lastMould = q;
      var ctx = crumbCanvas.getContext('2d');
      ctx.fillStyle = 'rgb(' + Math.round(lerp(248, 224, u)) + ',' + Math.round(lerp(238, 214, u)) + ',' + Math.round(lerp(212, 186, u)) + ')';
      ctx.fillRect(0, 0, 512, 512);

      // Realistic porous bread crumb grain
      var rand = seeded(5502);
      for (var p = 0; p < 520; p++) {
        var pr = 1.2 + rand() * 3.2;
        ctx.fillStyle = p % 3 === 0 ? 'rgba(176,144,102,0.22)' : 'rgba(255,250,236,0.24)';
        ctx.beginPath(); ctx.arc(rand() * 512, rand() * 512, pr, 0, Math.PI * 2); ctx.fill();
      }

      if (u > 0.06) {
        var m = LAB.clamp((u - 0.06) / 0.94, 0, 1);
        var rSp = seeded(5599);
        colonies.forEach(function (col) {
          var cm = LAB.clamp((m - col.delay) / (1 - col.delay), 0, 1);
          if (cm <= 0.01) return;
          var rad = col.r * (0.28 + 0.82 * cm);
          // Powdery white mycelium outer ring + green/blue spore center
          var grad = ctx.createRadialGradient(col.x, col.y, 1, col.x, col.y, rad);
          grad.addColorStop(0.00, 'rgba(' + col.pal.core + ', ' + (cm * 0.92).toFixed(2) + ')');
          grad.addColorStop(0.48, 'rgba(' + col.pal.mid + ', ' + (cm * 0.72).toFixed(2) + ')');
          grad.addColorStop(0.78, 'rgba(218, 228, 222, ' + (cm * 0.56).toFixed(2) + ')');
          grad.addColorStop(1.00, 'rgba(218, 228, 222, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.arc(col.x, col.y, rad, 0, Math.PI * 2); ctx.fill();

          // Fine powdery fungal spore stippling dots inside each colony
          for (var sp = 0; sp < 14; sp++) {
            var sa = rSp() * Math.PI * 2;
            var sr = Math.sqrt(rSp()) * rad * 0.78;
            ctx.fillStyle = sp % 4 === 0
              ? 'rgba(232,240,236,' + (cm * 0.65).toFixed(2) + ')'
              : 'rgba(' + col.pal.core + ',' + (cm * 0.78).toFixed(2) + ')';
            ctx.beginPath();
            ctx.arc(col.x + Math.cos(sa) * sr, col.y + Math.sin(sa) * sr, 1.2 + rSp() * 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }
      crumbTex.needsUpdate = true;
    }
    paintBread(0);

    var crustMat = new THREE.MeshStandardMaterial({ color: 0xb67232, roughness: 0.78 });
    var crumbMat = new THREE.MeshStandardMaterial({ map: crumbTex, roughness: 0.90 });
    var breadSlice = new THREE.Mesh(sliceGeo, [crumbMat, crustMat]);
    breadSlice.position.set(0, 0.08, 0.04);
    breadSlice.castShadow = true; breadSlice.receiveShadow = true;
    g.add(breadSlice);

    // 96 miniature fuzzy 3D fungal tufts & tiny spore-stalk micro-clusters (green + Penicillium blue + white mycelium!)
    var fuzzGroup = new THREE.Group();
    fuzzGroup.position.set(0, 0.286, 0.04);
    g.add(fuzzGroup);

    var fMats = [
      new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.98 }), // forest green fungi
      new THREE.MeshStandardMaterial({ color: 0x388697, roughness: 0.98 }), // Penicillium blue-teal fungi
      new THREE.MeshStandardMaterial({ color: 0x588157, roughness: 0.98 }), // sage moss green
      new THREE.MeshStandardMaterial({ color: 0x457b9d, roughness: 0.98 }), // powdery blue mould
      new THREE.MeshStandardMaterial({ color: 0xd8e2dc, roughness: 0.98 })  // pale fuzzy white mycelium halo
    ];
    var tinyTuftGeo = new THREE.IcosahedronGeometry(1, 0);
    var tinyStalkGeo = new THREE.CylinderGeometry(0.004, 0.006, 0.042, 5);
    var fungiItems = [];
    var rF = seeded(5612);

    // Generate 14 natural tight cluster centers on the bread slice and populate miniature fungi bits around each!
    for (var cl = 0; cl < 14; cl++) {
      var clX = (rF() - 0.5) * 1.08;
      var clZ = (rF() - 0.5) * 0.98;
      var clDelay = rF() * 0.36;
      var isBlue = (cl % 3 === 1);
      var count = 6 + Math.floor(rF() * 4);
      for (var bit = 0; bit < count; bit++) {
        var ba = rF() * Math.PI * 2;
        var bd = Math.sqrt(rF()) * 0.14;
        var bx = LAB.clamp(clX + Math.cos(ba) * bd, -0.60, 0.60);
        var bz = LAB.clamp(clZ + Math.sin(ba) * bd, -0.54, 0.56);
        var rad = 0.015 + rF() * 0.024;
        var isEdge = bd > 0.095;
        var matIdx = isEdge ? 4 : (isBlue ? (bit % 2 === 0 ? 1 : 3) : (bit % 2 === 0 ? 0 : 2));
        var m = new THREE.Mesh(tinyTuftGeo, fMats[matIdx]);
        m.position.set(bx, rad * 0.38, bz);
        m.rotation.set(rF() * 3, rF() * 3, rF() * 3);
        m.scale.set(0.001, 0.001, 0.001);
        fuzzGroup.add(m);
        fungiItems.push({ mesh: m, rx: rad * (0.9 + rF() * 0.4), ry: rad * (0.45 + rF() * 0.65), rz: rad * (0.9 + rF() * 0.4), delay: clDelay + rF() * 0.15 });

        // Add tiny delicate fungal spore-head stalks on a third of the central bits
        if (!isEdge && bit % 3 === 0) {
          var st = new THREE.Mesh(tinyStalkGeo, fMats[4]);
          st.position.set(bx, 0.020, bz);
          st.rotation.set((rF() - 0.5) * 0.4, 0, (rF() - 0.5) * 0.4);
          var cap = new THREE.Mesh(tinyTuftGeo, fMats[isBlue ? 1 : 0]);
          cap.scale.setScalar(0.011);
          cap.position.y = 0.024;
          st.add(cap);
          st.scale.set(0.001, 0.001, 0.001);
          fuzzGroup.add(st);
          fungiItems.push({ mesh: st, rx: 1, ry: 0.7 + rF() * 0.65, rz: 1, delay: clDelay + 0.18 });
        }
      }
    }

    return {
      id: 'mould',
      group: g,
      update: function (p) {
        var u = easeInOut(p);
        paintBread(u);
        fuzzGroup.visible = u > 0.12;
        if (fuzzGroup.visible) {
          fungiItems.forEach(function (it) {
            var gAmt = LAB.clamp((u - 0.12 - it.delay * 0.6) / 0.55, 0, 1);
            if (gAmt <= 0.01) {
              it.mesh.visible = false;
            } else {
              it.mesh.visible = true;
              it.mesh.scale.set(it.rx * gAmt, it.ry * gAmt, it.rz * gAmt);
            }
          });
        }
      }
    };
  }

  // 6. Rusting of Iron Wrench (undesirable) — Nano Banana photorealistic corroded iron texture!
  function buildRustWrenchExhibit() {
    var g = new THREE.Group();

    // Two sleek dark-slate cradle blocks holding the forged steel spanner cleanly off platter
    var cradleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.25 });
    [-0.78, 0.78].forEach(function (cx) {
      var blk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.56), cradleMat);
      blk.position.set(cx, 0.13, 0);
      blk.castShadow = true; blk.receiveShadow = true;
      g.add(blk);
    });

    // High-res 512x512 brushed forged steel -> Nano Banana heavily corroded rusted iron texture + bump map!
    var rustCanvas = document.createElement('canvas');
    rustCanvas.width = 512; rustCanvas.height = 512;
    var rustTex = new THREE.CanvasTexture(rustCanvas);
    setSRGB(rustTex);
    rustTex.anisotropy = 4;

    var rustBumpCanvas = document.createElement('canvas');
    rustBumpCanvas.width = 256; rustBumpCanvas.height = 256;
    var rustBumpTex = new THREE.CanvasTexture(rustBumpCanvas);

    var rustImg = null;
    var lastRust = -1;
    function paintWrench(u) {
      var q = Math.round(u * 28);
      if (q === lastRust) return;
      lastRust = q;
      var ctx = rustCanvas.getContext('2d');
      // Clean brushed chrome-vanadium forged steel base
      var sg = ctx.createLinearGradient(0, 0, 512, 512);
      sg.addColorStop(0.0, '#c8d2dc');
      sg.addColorStop(0.35, '#e2e8f0');
      sg.addColorStop(0.68, '#b5c1ce');
      sg.addColorStop(1.0, '#d6dfe8');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, 512, 512);
      var rS = seeded(6619);
      for (var li = 0; li < 240; li++) {
        ctx.fillStyle = li % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(71,85,105,0.09)';
        ctx.fillRect(0, rS() * 512, 512, 1.5);
      }

      if (u > 0.02) {
        if (rustImg) {
          ctx.save();
          ctx.globalAlpha = LAB.clamp(u * 1.05, 0, 1);
          ctx.drawImage(rustImg, 0, 0, 512, 512);
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = LAB.clamp(u, 0, 1);
          ctx.fillStyle = '#8a3c1b';
          ctx.fillRect(0, 0, 512, 512);
          ctx.restore();
        }
      }
      rustTex.needsUpdate = true;
    }

    var rImg = new Image();
    rImg.crossOrigin = 'anonymous';
    rImg.onload = function () {
      rustImg = rImg;
      var bctx = rustBumpCanvas.getContext('2d');
      bctx.filter = 'grayscale(100%) contrast(160%)';
      bctx.drawImage(rImg, 0, 0, 256, 256);
      bctx.filter = 'none';
      rustBumpTex.needsUpdate = true;
      lastRust = -1;
      paintWrench(easeInOut(progress));
    };
    rImg.src = 'textures/rust-albedo.jpg';
    paintWrench(0);

    var wrenchMat = new THREE.MeshStandardMaterial({
      map: rustTex, bumpMap: rustBumpTex, bumpScale: 0.004, roughness: 0.22, metalness: 0.88
    });

    // Open-ended forged spanner silhouette via ExtrudeGeometry
    var ws = new THREE.Shape();
    ws.moveTo(-0.92,  0.12);
    ws.lineTo( 0.92,  0.12);
    ws.quadraticCurveTo(1.20, 0.34, 1.54, 0.24);
    ws.lineTo(1.56,  0.12);
    ws.lineTo(1.24,  0.10);
    ws.lineTo(1.24, -0.10);
    ws.lineTo(1.56, -0.12);
    ws.lineTo(1.54, -0.24);
    ws.quadraticCurveTo(1.20, -0.34, 0.92, -0.12);
    ws.lineTo(-0.92, -0.12);
    ws.quadraticCurveTo(-1.20, -0.38, -1.58, -0.26);
    ws.lineTo(-1.60, -0.13);
    ws.lineTo(-1.25, -0.11);
    ws.lineTo(-1.25,  0.11);
    ws.lineTo(-1.60,  0.13);
    ws.lineTo(-1.58,  0.26);
    ws.quadraticCurveTo(-1.20, 0.38, -0.92, 0.12);

    var wrenchGeo = new THREE.ExtrudeGeometry(ws, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.024, bevelSegments: 4 });
    wrenchGeo.rotateX(-Math.PI / 2);

    var posA = wrenchGeo.attributes.position;
    var uvA  = wrenchGeo.attributes.uv;
    for (var i = 0; i < posA.count; i++) {
      uvA.setXY(i, (posA.getX(i) + 1.65) / 3.3, (posA.getZ(i) + 0.45) / 0.9);
    }
    uvA.needsUpdate = true;

    var wrench = new THREE.Mesh(wrenchGeo, wrenchMat);
    wrench.position.set(0, 0.28, 0);
    wrench.castShadow = true; wrench.receiveShadow = true;
    g.add(wrench);

    // Natural organic rust-dust staining + fine crumbled rust granules on platter below wrench (ZERO rectangular border!)
    var dustCanvas = document.createElement('canvas');
    dustCanvas.width = 512; dustCanvas.height = 256;
    var dctx = dustCanvas.getContext('2d');
    dctx.clearRect(0, 0, 512, 256);
    var rDust = seeded(6628);
    // Scattered soft overlapping irregular rust-powder halos strictly within safe inner ellipse
    var dustBlobs = [
      { x: 256, y: 128, rx: 145, ry: 44, a: 0.34 },
      { x: 170, y: 124, rx: 78,  ry: 34, a: 0.28 },
      { x: 344, y: 132, rx: 82,  ry: 36, a: 0.28 },
      { x: 225, y: 142, rx: 64,  ry: 28, a: 0.24 },
      { x: 296, y: 114, rx: 68,  ry: 28, a: 0.22 }
    ];
    dustBlobs.forEach(function (db) {
      dctx.save();
      dctx.translate(db.x, db.y);
      dctx.scale(1, db.ry / db.rx);
      var dg = dctx.createRadialGradient(0, 0, 2, 0, 0, db.rx);
      dg.addColorStop(0.0, 'rgba(138, 52, 18, ' + db.a + ')');
      dg.addColorStop(0.55, 'rgba(162, 68, 24, ' + (db.a * 0.45).toFixed(3) + ')');
      dg.addColorStop(1.0, 'rgba(162, 68, 24, 0)');
      dctx.fillStyle = dg;
      dctx.beginPath(); dctx.arc(0, 0, db.rx, 0, Math.PI * 2); dctx.fill();
      dctx.restore();
    });
    // Fine powdery rust dust stippling flecks concentrated right beneath the wrench
    for (var ds = 0; ds < 360; ds++) {
      var aD = rDust() * Math.PI * 2;
      var radD = Math.sqrt(rDust());
      var px = 256 + Math.cos(aD) * radD * 185;
      var py = 128 + Math.sin(aD) * radD * 58;
      var pr = 0.8 + rDust() * 2.4;
      dctx.fillStyle = ds % 3 === 0 ? 'rgba(116,40,14,0.48)' : 'rgba(168,72,22,0.36)';
      dctx.beginPath(); dctx.arc(px, py, pr, 0, Math.PI * 2); dctx.fill();
    }
    var dustTex = new THREE.CanvasTexture(dustCanvas);
    setSRGB(dustTex);

    var dustMat = new THREE.MeshBasicMaterial({ map: dustTex, transparent: true, opacity: 0, depthWrite: false });
    var dustPatch = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.55), dustMat);
    dustPatch.rotation.x = -Math.PI / 2;
    dustPatch.position.set(0, 0.008, 0);
    g.add(dustPatch);

    var flakesGroup = new THREE.Group();
    flakesGroup.position.y = 0.012;
    g.add(flakesGroup);
    var fColors = [0x7c2d12, 0x9a3412, 0xb45309, 0x5c2410];
    var fGeo = new THREE.DodecahedronGeometry(1, 0);
    var rand = seeded(6609);
    for (var f = 0; f < 54; f++) {
      var fr = 0.014 + rand() * 0.024;
      var fl = new THREE.Mesh(fGeo, new THREE.MeshStandardMaterial({ color: fColors[f % fColors.length], roughness: 0.96 }));
      fl.position.set((rand() - 0.5) * 2.55, fr * 0.28, (rand() - 0.5) * 0.85);
      fl.scale.set(fr * (0.9 + rand() * 0.8), fr * 0.35, fr * (0.8 + rand() * 0.7));
      fl.rotation.set(rand() * 2, rand() * Math.PI, rand() * 2);
      flakesGroup.add(fl);
    }

    return {
      id: 'rust',
      group: g,
      update: function (p) {
        var u = easeInOut(p);
        paintWrench(u);
        wrenchMat.metalness = lerp(0.88, 0.14, u);
        wrenchMat.roughness = lerp(0.20, 0.92, u);
        wrenchMat.bumpScale = lerp(0.003, 0.042, u);
        var fs = LAB.clamp((u - 0.28) / 0.72, 0.001, 1);
        flakesGroup.visible = u > 0.28;
        flakesGroup.scale.set(1, fs, 1);
        dustMat.opacity = fs * 0.88;
      }
    };
  }

  // 7. Rotting of Cut Apple (undesirable) — Nano Banana fresh & rotting cut-apple cross-section textures!
  function buildAppleExhibit(woodPair) {
    var g = new THREE.Group();

    // Warm wooden chopping board (y = 0 to 0.12)
    var board = new THREE.Mesh(
      new THREE.BoxGeometry(2.26, 0.12, 1.54),
      new THREE.MeshStandardMaterial({ map: woodPair.albedo, color: 0xe6caa8, roughness: 0.68, metalness: 0.02 })
    );
    board.position.y = 0.06;
    board.castShadow = true; board.receiveShadow = true;
    g.add(board);

    // High-res 512x512 cut-apple cross-section canvas blending Nano Banana apple-fresh.jpg -> apple-rot.jpg!
    var fleshCanvas = document.createElement('canvas');
    fleshCanvas.width = 512; fleshCanvas.height = 512;
    var fleshTex = new THREE.CanvasTexture(fleshCanvas);
    setSRGB(fleshTex);
    fleshTex.anisotropy = 4;

    var freshImg = null, rotImg = null;
    var lastApple = -1;
    function paintAppleFlesh(u) {
      var q = Math.round(u * 28);
      if (q === lastApple) return;
      lastApple = q;
      var ctx = fleshCanvas.getContext('2d');
      ctx.fillStyle = '#fff7e0';
      ctx.fillRect(0, 0, 512, 512);

      if (freshImg) {
        ctx.drawImage(freshImg, 0, 0, 512, 512);
      } else {
        ctx.fillStyle = '#fff6da';
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = '#c82028';
        ctx.lineWidth = 22;
        ctx.beginPath(); ctx.arc(256, 256, 240, 0, Math.PI * 2); ctx.stroke();
      }

      if (u > 0.02) {
        if (rotImg) {
          ctx.save();
          ctx.globalAlpha = LAB.clamp(u, 0, 1);
          ctx.drawImage(rotImg, 0, 0, 512, 512);
          ctx.restore();
        } else {
          ctx.fillStyle = 'rgba(104, 58, 24, ' + (u * 0.85).toFixed(2) + ')';
          ctx.fillRect(0, 0, 512, 512);
        }
      }
      fleshTex.needsUpdate = true;
    }

    var imgF = new Image();
    imgF.crossOrigin = 'anonymous';
    imgF.onload = function () { freshImg = imgF; lastApple = -1; paintAppleFlesh(easeInOut(progress)); };
    imgF.src = 'textures/apple-fresh.jpg';

    var imgR = new Image();
    imgR.crossOrigin = 'anonymous';
    imgR.onload = function () { rotImg = imgR; lastApple = -1; paintAppleFlesh(easeInOut(progress)); };
    imgR.src = 'textures/apple-rot.jpg';
    paintAppleFlesh(0);

    var skinMat  = new THREE.MeshStandardMaterial({ color: 0xcf222a, roughness: 0.24, metalness: 0.04 });
    var fleshMat = new THREE.MeshStandardMaterial({ map: fleshTex, roughness: 0.42 });
    var stemMat  = new THREE.MeshStandardMaterial({ color: 0x4b2e19, roughness: 0.85 });
    var leafMat  = new THREE.MeshStandardMaterial({ color: 0x3f8f38, roughness: 0.55, side: THREE.DoubleSide });

    function makeHalf(withLeaf) {
      var hg = new THREE.Group();
      // Organic apple hemisphere dome with subtle apple-contour lobe curve
      var domeGeo = new THREE.SphereGeometry(0.54, 32, 20, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5);
      var dp = domeGeo.attributes.position;
      for (var di = 0; di < dp.count; di++) {
        var dx = dp.getX(di), dy = dp.getY(di), dz = dp.getZ(di);
        // Gentle apple heart contour (slightly wider near top shoulder, tapered near blossom base)
        var shoulder = 1.0 + Math.sin(dz * 2.4) * 0.06;
        dp.setXYZ(di, dx * shoulder, dy * 0.80, dz * 1.04);
      }
      domeGeo.computeVertexNormals();
      var dome = new THREE.Mesh(domeGeo, skinMat);
      dome.position.y = 0.42;
      dome.castShadow = true; dome.receiveShadow = true;
      hg.add(dome);

      // Cut face mapped 1:1 to our Nano Banana circular cross-section texture
      var faceGeo = new THREE.CircleGeometry(0.545, 36);
      var face = new THREE.Mesh(faceGeo, fleshMat);
      face.rotation.x = -Math.PI / 2;
      face.scale.set(1.0, 1.04, 1);
      face.position.y = 0.422;
      face.receiveShadow = true;
      hg.add(face);

      // Curved woody apple stem anchored cleanly into the top indent of the apple half
      var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.16, 8), stemMat);
      stem.position.set(0, 0.41, -0.54);
      stem.rotation.x = -1.18;
      hg.add(stem);

      if (withLeaf) {
        // Pointed organic apple leaf attached cleanly directly onto the stem (never floating!)
        var leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0);
        leafShape.quadraticCurveTo(0.09, 0.08, 0.06, 0.20);
        leafShape.quadraticCurveTo(0.02, 0.27, 0, 0.30);
        leafShape.quadraticCurveTo(-0.02, 0.27, -0.06, 0.20);
        leafShape.quadraticCurveTo(-0.09, 0.08, 0, 0);
        var leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
        leafGeo.rotateX(Math.PI / 2);
        var lf = new THREE.Mesh(leafGeo, leafMat);
        lf.position.set(0.01, 0.425, -0.58);
        lf.rotation.set(0.28, 0.72, -0.22);
        lf.castShadow = true;
        hg.add(lf);
      }
      return hg;
    }

    var halfL = makeHalf(true);
    halfL.position.set(-0.56, 0.12, 0.10);
    halfL.rotation.set(0.22, 0.22, -0.15);
    g.add(halfL);

    var halfR = makeHalf(false);
    halfR.position.set(0.56, 0.12, -0.06);
    halfR.rotation.set(0.18, -0.40, 0.16);
    g.add(halfR);

    // Delicate miniature winged fruit flies circling lazily once rotted
    var flies = [];
    var flyBodyMat = new THREE.MeshBasicMaterial({ color: 0x292524 });
    var flyWingMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
    for (var f = 0; f < 4; f++) {
      var fg = new THREE.Group();
      var body = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), flyBodyMat);
      body.scale.set(0.8, 0.8, 1.6);
      fg.add(body);
      [-1, 1].forEach(function (ws) {
        var wing = new THREE.Mesh(new THREE.CircleGeometry(0.018, 6), flyWingMat);
        wing.position.set(ws * 0.014, 0.008, 0);
        wing.rotation.set(-0.5, 0, ws * 0.45);
        fg.add(wing);
      });
      fg.visible = false;
      g.add(fg);
      flies.push(fg);
    }

    return {
      id: 'apple',
      group: g,
      update: function (p, dt, time) {
        var u = easeInOut(p);
        paintAppleFlesh(u);
        skinMat.color.setRGB(lerp(0.82, 0.38, u), lerp(0.13, 0.17, u), lerp(0.15, 0.11, u));
        skinMat.roughness = lerp(0.22, 0.88, u);
        fleshMat.roughness = lerp(0.38, 0.92, u);
        leafMat.color.setRGB(lerp(0.25, 0.42, u), lerp(0.56, 0.32, u), lerp(0.22, 0.14, u));

        // Subtle shriveling collapse as apple decays
        var shY = lerp(1.0, 0.78, u);
        var shXZ = lerp(1.0, 0.90, u);
        halfL.scale.set(shXZ, shY, shXZ);
        halfR.scale.set(shXZ, shY, shXZ);

        flies.forEach(function (fg, k) {
          fg.visible = u > 0.62;
          var a = time * (2.4 + k * 0.55) + k * 1.6;
          var rad = 0.42 + k * 0.12;
          fg.position.set(Math.cos(a) * rad, 0.78 + Math.sin(a * 1.8) * 0.12, Math.sin(a) * rad);
          fg.rotation.y = -a;
        });
      }
    };
  }

  // 8. Spoiling of Leftover Milk (undesirable) — 60 fine small coagulated curd flecks + soft wispy sour odour!
  function buildSpoiledMilkExhibit(ceramicPair) {
    var g = new THREE.Group();

    // Porcelain coaster (y = 0 to 0.05)
    var coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.88, 0.05, 36),
      new THREE.MeshStandardMaterial({ map: ceramicPair.albedo, color: 0xf1f5f9, roughness: 0.28 })
    );
    coaster.position.y = 0.025;
    coaster.receiveShadow = true;
    g.add(coaster);

    // Clear borosilicate glass milk carafe / jug (y = 0.06 to 1.80)
    var jugPts = [
      new THREE.Vector2(0.001, 0.06),
      new THREE.Vector2(0.60, 0.06),
      new THREE.Vector2(0.68, 0.28),
      new THREE.Vector2(0.66, 0.96),
      new THREE.Vector2(0.50, 1.38),
      new THREE.Vector2(0.56, 1.72),
      new THREE.Vector2(0.62, 1.80),
      new THREE.Vector2(0.57, 1.81),
      new THREE.Vector2(0.51, 1.72),
      new THREE.Vector2(0.45, 1.38),
      new THREE.Vector2(0.60, 0.96),
      new THREE.Vector2(0.62, 0.28),
      new THREE.Vector2(0.55, 0.12),
      new THREE.Vector2(0.001, 0.12)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf0f9ff, roughness: 0.08, metalness: 0.10, transparent: true, opacity: 0.32,
      depthWrite: false
    });
    var jug = new THREE.Mesh(new THREE.LatheGeometry(jugPts, 40), glassMat);
    jug.renderOrder = 4;
    g.add(jug);

    // Arched glass side handle
    var handle = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 12, 24, Math.PI), glassMat);
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.62, 1.06, 0);
    g.add(handle);

    // Bottom layer: fresh creamy milk -> settled thick sour off-white curds
    var lowerMat = new THREE.MeshStandardMaterial({ color: 0xfdfdfd, roughness: 0.16, metalness: 0.02 });
    var lowerLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.56, 0.68, 32), lowerMat);
    lowerLiq.position.y = 0.47;
    g.add(lowerLiq);

    // Top layer: blends seamlessly with fresh milk in Before, turns translucent sour yellowish whey in After!
    var wheyMat = new THREE.MeshStandardMaterial({
      color: 0xfdfdfd, roughness: 0.12, metalness: 0.03, transparent: true, opacity: 0.96, depthWrite: false
    });
    var wheyLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.525, 0.58, 0.46, 32), wheyMat);
    wheyLayer.position.y = 1.04;
    wheyLayer.renderOrder = 2;
    g.add(wheyLayer);

    // 62 small, fine, irregular coagulated curd flecks & sour flakes suspended throughout whey & top meniscus!
    var clumpsGroup = new THREE.Group();
    g.add(clumpsGroup);
    var clumpMats = [
      new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.88 }),
      new THREE.MeshStandardMaterial({ color: 0xf5f0c4, roughness: 0.92 }),
      new THREE.MeshStandardMaterial({ color: 0xfffdf5, roughness: 0.85 })
    ];
    var bitGeo = new THREE.IcosahedronGeometry(1, 0);
    var clumpBits = [];
    var rand = seeded(8088);
    for (var c = 0; c < 62; c++) {
      var a = rand() * Math.PI * 2;
      var yPos = c < 24
        ? (1.22 + (rand() - 0.5) * 0.06)       // 24 fine flecks clustered on top surface
        : (0.76 + rand() * 0.45);              // 38 fine curds suspended in whey
      var maxR = lerp(0.52, 0.46, (yPos - 0.76) / 0.50);
      var rad = Math.sqrt(rand()) * maxR;
      var sz = 0.016 + rand() * 0.024;
      var cl = new THREE.Mesh(bitGeo, clumpMats[c % clumpMats.length]);
      cl.position.set(Math.cos(a) * rad, yPos, Math.sin(a) * rad);
      cl.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      cl.scale.set(0.001, 0.001, 0.001);
      cl.renderOrder = 3;
      clumpsGroup.add(cl);
      clumpBits.push({
        mesh: cl,
        sx: sz * (0.85 + rand() * 0.65),
        sy: sz * (0.55 + rand() * 0.55),
        sz: sz * (0.85 + rand() * 0.65),
        delay: rand() * 0.35
      });
    }

    // Soft wispy sour odour sprites rising gently above carafe mouth (no cartoon green balls!)
    var sourTex = makeSoftWispTexture(196, 214, 118);
    var fumes = [];
    for (var s = 0; s < 6; s++) {
      var fMat = new THREE.SpriteMaterial({ map: sourTex, transparent: true, opacity: 0, depthWrite: false });
      var fm = new THREE.Sprite(fMat);
      fm.userData = { phase: s / 6, x: (s - 2.5) * 0.09, rot: s * 1.1 };
      g.add(fm);
      fumes.push(fm);
    }

    return {
      id: 'milkspoil',
      group: g,
      update: function (p, dt, time) {
        var u = easeInOut(p);
        lowerMat.color.setRGB(lerp(0.99, 0.96, u), lerp(0.99, 0.94, u), lerp(0.99, 0.78, u));
        lowerMat.roughness = lerp(0.14, 0.80, u);

        wheyMat.color.setRGB(lerp(0.99, 0.86, u), lerp(0.99, 0.88, u), lerp(0.99, 0.48, u));
        wheyMat.opacity = lerp(0.96, 0.44, u);

        clumpsGroup.visible = u > 0.14;
        if (clumpsGroup.visible) {
          clumpBits.forEach(function (b) {
            var gAmt = LAB.clamp((u - 0.14 - b.delay * 0.5) / 0.55, 0, 1);
            if (gAmt <= 0.01) {
              b.mesh.visible = false;
            } else {
              b.mesh.visible = true;
              b.mesh.scale.set(b.sx * gAmt, b.sy * gAmt, b.sz * gAmt);
            }
          });
        }

        var stench = LAB.clamp((u - 0.40) / 0.60, 0, 1);
        fumes.forEach(function (fm) {
          var cyc = (time * 0.55 + fm.userData.phase) % 1;
          fm.position.set(
            fm.userData.x + Math.sin(time * 2.1 + fm.userData.phase * 5) * 0.09,
            1.78 + cyc * 0.78,
            Math.cos(time * 1.7 + fm.userData.phase * 4) * 0.06
          );
          var sc = 0.28 + cyc * 0.48;
          fm.scale.set(sc, sc * 0.9, 1);
          fm.material.rotation = fm.userData.rot + cyc * 0.7;
          fm.material.opacity = Math.sin(cyc * Math.PI) * stench * 0.44;
        });
      }
    };
  }

  /* ───────────────────────── Interaction & State Machine ───────────────────────── */
  function showSpecimen(index) {
    specimenList.forEach(function (s, i) {
      s.group.visible = (i === index);
      if (i === index) s.update(progress, 0.016, clockT);
    });
    paintPlaque();
  }

  function setChoicesState(enabled, pickedChoice, correctType) {
    ['des-btn-des', 'des-btn-undes'].forEach(function (id) {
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

  function triggerObserve() {
    if (phase === 'animating') return;
    if (phase === 'before') {
      phase = 'animating';
      animT = 0;
      progress = 0;
      setChoicesState(false);
      updateUI();
      paintPlaque();
    } else if (phase === 'observed' || phase === 'classified') {
      // Allow replaying Before → After without resetting classification if already classified
      animT = 0;
      progress = 0;
      var wasClassified = (phase === 'classified');
      phase = 'animating';
      specimenList[idx].replayWasClassified = wasClassified;
      updateUI();
      paintPlaque();
    }
  }

  function pickChoice(choice) {
    if (phase !== 'observed') return;
    var item = ITEMS[idx];
    var ok = choice === item.type;
    results.push({ name: item.name, type: item.type, picked: choice, correct: ok });
    phase = 'classified';
    setChoicesState(false, choice, item.type);

    var fb = LAB.$('des-feedback');
    var label = item.type === 'desirable' ? 'Desirable change' : 'Undesirable change';
    var art = item.type === 'desirable' ? 'a' : 'an';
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
    phase = 'before';
    progress = 0;
    animT = 0;
    setChoicesState(false);
    var fb = LAB.$('des-feedback');
    fb.textContent = 'Observe Before → After change first';
    fb.className = 'badge-fb';
    showSpecimen(idx);
    updateUI();
  }

  function resetAll() {
    idx = 0;
    phase = 'before';
    progress = 0;
    animT = 0;
    results = [];
    specimenList.forEach(function (s) { s.replayWasClassified = false; });
    setChoicesState(false);
    var fb = LAB.$('des-feedback');
    fb.textContent = 'Observe Before → After change first';
    fb.className = 'badge-fb';
    showSpecimen(idx);
    updateUI();
  }

  function updateUI() {
    var item = ITEMS[idx];
    var isLast = idx >= ITEMS.length - 1;

    LAB.$('des-cur').textContent = item.name + ' (' + (idx + 1) + ' / ' + ITEMS.length + ')';

    var stageTxt = 'Before change';
    if (phase === 'animating') stageTxt = 'Transforming (Before → After)…';
    else if (phase === 'observed') stageTxt = 'After change · ready to classify';
    else if (phase === 'classified') stageTxt = 'After change · classified ✓';
    LAB.$('des-stage').textContent = stageTxt;

    var correctCount = results.filter(function (r) { return r.correct; }).length;
    LAB.$('des-score').textContent = correctCount + ' / ' + ITEMS.length;

    // Primary button text & state
    var obsBtn = LAB.$('des-observe');
    if (phase === 'before') {
      obsBtn.textContent = 'Observe change (Before → After)';
      obsBtn.disabled = false;
    } else if (phase === 'animating') {
      obsBtn.textContent = 'Observing change…';
      obsBtn.disabled = true;
    } else {
      obsBtn.textContent = 'Replay change (Before → After)';
      obsBtn.disabled = false;
    }

    // CRITICAL RULE: On the final (8th) item, disable AND hide Next change and span Start over full-width
    var nextBtn = LAB.$('des-next');
    var navRow  = LAB.$('des-nav-row');
    nextBtn.disabled = isLast;
    nextBtn.hidden   = isLast;
    navRow.classList.toggle('single', isLast);

    var stepDone = 0;
    if (phase === 'observed') stepDone = 1;
    else if (phase === 'classified') stepDone = (results.length >= ITEMS.length) ? 3 : 2;
    LAB.steps('des-steps', stepDone);

    var tbl = LAB.$('des-table');
    if (!results.length) {
      tbl.innerHTML = '<span class="sub">No changes classified yet.</span>';
    } else {
      var rows = results.slice(-8).reverse().map(function (r) {
        var cls = r.type === 'desirable' ? 'tag-des' : 'tag-undes';
        var txt = r.type === 'desirable' ? 'Desirable' : 'Undesirable';
        var mark = r.correct ? '✓' : '✗';
        return '<tr><td>' + r.name + '</td><td class="' + cls + '">' + txt + ' ' + mark + '</td></tr>';
      }).join('');
      tbl.innerHTML = '<table><thead><tr><th>Real-World Change</th><th>Type</th></tr></thead><tbody>' + rows + '</tbody></table>';
    }

    var explain = '';
    if (phase === 'before' || phase === 'animating') {
      explain = item.beforeNote;
    } else if (phase === 'observed') {
      explain = item.afterNote;
    } else {
      var tag = item.type === 'desirable' ? 'Desirable change' : 'Undesirable change';
      var art = item.type === 'desirable' ? 'a' : 'an';
      if (isLast) {
        explain = '<b>' + item.name + '</b> is ' + art + ' <b>' + tag + '</b> (' + item.clue + '). You examined all <b>' + ITEMS.length + ' real-world changes</b> with <b>' + correctCount + ' / ' + ITEMS.length + '</b> correct — press <b>Start over</b> to review again!';
      } else {
        explain = '<b>' + item.name + '</b> is ' + art + ' <b>' + tag + '</b> (' + item.clue + '). Press <b>Next change</b> to rotate the next exhibit onto the turntable.';
      }
    }
    LAB.$('des-explain').innerHTML = explain;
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

  function hitTestsShowcase(clientX, clientY) {
    if (!canvas3d || !camera || !platterGroup) return false;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    var cur = specimenList[idx];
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

    var fillLight = new THREE.DirectionalLight(0xdbeafe, 0.46);
    fillLight.position.set(-5.5, 5.0, 4.0);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xffffff, 0.30);
    rimLight.position.set(0, 6.0, -5.0);
    scene.add(rimLight);

    sharedTextures.wood    = loadTexturePair('textures/wood-albedo.jpg',    makeFallbackWood,    1, 1);
    sharedTextures.ceramic = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    sharedTextures.wall    = loadTexturePair('textures/wall-albedo.jpg',    makeFallbackWall,    4, 2);
    sharedTextures.soil    = loadTexturePair('textures/soil-albedo.jpg',    makeFallbackSoil,    2, 2);
    sharedTextures.grass   = loadTexturePair('textures/grass-albedo.jpg',   makeFallbackGrass,   1, 1);

    scene.add(buildStudioBackdrop(sharedTextures.wall));
    scene.add(buildWoodenTable(sharedTextures.wood));
    scene.add(buildExhibitionTurntable(sharedTextures.ceramic));

    specimenList = [
      buildMangoExhibit(sharedTextures.grass),
      buildClayCurdExhibit(),
      buildBreadLoafExhibit(),
      buildCompostExhibit(sharedTextures.wood, sharedTextures.soil, sharedTextures.grass),
      buildMouldBreadExhibit(sharedTextures.ceramic),
      buildRustWrenchExhibit(),
      buildAppleExhibit(sharedTextures.wood),
      buildSpoiledMilkExhibit(sharedTextures.ceramic)
    ];
    specimenList.forEach(function (s) {
      s.group.position.y = PLATTER_TOP;
      s.group.visible = false;
      platterGroup.add(s.group);
    });

    showSpecimen(0);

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
      pointerMode = hitTestsShowcase(ev.clientX, ev.clientY) ? 'hitCandidate' : 'orbit';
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
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.75, 1.75);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0068,  0.38, 1.38);
      } else if (!pointerMode) {
        hoverShowcase = phase !== 'animating' && hitTestsShowcase(ev.clientX, ev.clientY);
        canvas3d.style.cursor = hoverShowcase ? 'pointer' : 'grab';
      }
    });

    function endPtr(ev) {
      var wasClick = pointerMode === 'hitCandidate' &&
        Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) < 8;
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;
      if (wasClick) triggerObserve();
    }
    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoverShowcase = false; canvas3d.style.cursor = 'grab'; }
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

    // Gentle exhibition turntable rotation (pauses smoothly while user drags camera)
    if (pointerMode !== 'orbit') {
      turntableAngle += dt * 0.24;
      platterGroup.rotation.y = turntableAngle;
    }

    var cur = specimenList[idx];

    if (phase === 'animating') {
      animT += dt;
      var dur = 1.95;
      progress = LAB.clamp(animT / dur, 0, 1);
      if (progress >= 1) {
        if (cur && cur.replayWasClassified) {
          phase = 'classified';
          cur.replayWasClassified = false;
        } else {
          phase = 'observed';
          setChoicesState(true);
          var fb = LAB.$('des-feedback');
          fb.textContent = 'Pick Desirable or Undesirable for ' + ITEMS[idx].name;
          fb.className = 'badge-fb';
        }
        updateUI();
        paintPlaque();
      }
    }

    if (cur) cur.update(progress, dt, clockT);

    // Subtle exhibition ring feedback
    var ringTarget = 0;
    if (phase === 'animating') {
      statusRingMat.color.setHex(0xffc20e);
      ringTarget = 0.60;
    } else if (hoverShowcase) {
      statusRingMat.color.setHex(0xffc20e);
      ringTarget = 0.45;
    } else if (phase === 'observed') {
      statusRingMat.color.setHex(0x38bdf8);
      ringTarget = 0.32;
    }
    statusRingMat.opacity += (ringTarget - statusRingMat.opacity) * Math.min(1, dt * 10);

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  LAB.register('desirable', {
    init: function () {
      init3D();
      LAB.$('des-observe').addEventListener('click', triggerObserve);
      LAB.$('des-next').addEventListener('click', nextItem);
      LAB.$('des-reset').addEventListener('click', resetAll);

      ['des-btn-des', 'des-btn-undes'].forEach(function (id) {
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
