/* Ch 4 Topic 3: Non-Metals and Their Properties — 3D Chemistry Workbench
 * Two top tabs sharing one offline Three.js WebGL scene on a Class 6 wooden lab bench
 * with a minimal studio backdrop and Nano Banana PBR textures:
 *   Tab 1 (physical): 5 NCERT non-metals tested with a 3D Nano Banana claw hammer & 3D bulb circuit
 *   Tab 2 (oxide):    Burning sulfur in a 3D glass gas jar -> dissolving SO2 in water -> litmus test with 3D eye dropper
 */
(function () {
  var activeTab = 'physical'; // 'physical' | 'oxide'

  var SAMPLES = {
    sulfur: {
      name: 'Sulfur',
      appear: 'Dull yellow solid',
      lustre: 'Dull',
      conducts: false,
      color: 0xebd128,
      hex: '#ebd128',
      roughness: 0.86,
      metalness: 0.04,
      noteHammer: '<b>Sulfur</b> is a typical non-metal — instead of flattening into a sheet like a metal, it shatters into crumbly yellow powder when struck. Non-metals are <b>brittle</b>.',
      noteCircuit: 'The bulb stays <b>OFF</b>! <b>Sulfur</b> is a poor conductor of electricity (an <b>insulator</b>), as is typical for non-metals.',
      noteIdle: '<b>Sulfur</b> is a soft, dull yellow solid non-metal. Click the <b>3D hammer</b> to check if it flattens or crumbles, or run the <b>Circuit test</b> to check electrical conduction.'
    },
    coal: {
      name: 'Coal (Carbon)',
      appear: 'Dull black lump',
      lustre: 'Dull',
      conducts: false,
      color: 0x262a31,
      hex: '#262a31',
      roughness: 0.92,
      metalness: 0.03,
      noteHammer: '<b>Coal (Carbon)</b> breaks into jagged black chunks and dust under the hammer! Unlike iron or copper, coal is <b>non-malleable and brittle</b>.',
      noteCircuit: 'The bulb stays <b>OFF</b>! Ordinary <b>coal</b> is a poor conductor of electricity (insulator).',
      noteIdle: '<b>Coal</b> is a dull black form of carbon (non-metal). Strike it with the <b>3D hammer</b> or test it in the <b>bulb circuit</b>.'
    },
    iodine: {
      name: 'Iodine crystals',
      appear: 'Lustrous dark violet-grey (Exception!)',
      lustre: 'Lustrous (Exception)',
      conducts: false,
      color: 0x4b3860,
      hex: '#4b3860',
      roughness: 0.22,
      metalness: 0.62,
      noteHammer: 'Even though <b>Iodine crystals</b> have a shiny, metallic-like <b>lustre</b> (a famous NCERT exception among non-metals!), they still crumble cleanly when hammered — proving they are <b>brittle</b>.',
      noteCircuit: 'The bulb stays <b>OFF</b>! Despite its shiny lustrous appearance, <b>Iodine</b> is a non-metal and does <b>not</b> conduct electricity.',
      noteIdle: '<b>Iodine</b> is a special NCERT exception: unlike most dull non-metals, its dark violet-grey crystals have a natural <b>lustre</b>! Test its brittleness and conductivity.'
    },
    phosphorus: {
      name: 'Red Phosphorus',
      appear: 'Dull reddish-brown solid',
      lustre: 'Dull',
      conducts: false,
      color: 0xa63327,
      hex: '#a63327',
      roughness: 0.88,
      metalness: 0.04,
      noteHammer: '<b>Red Phosphorus</b> fractures easily into brittle reddish-brown crumbs when struck by the hammer — non-metals cannot be beaten into thin sheets.',
      noteCircuit: 'The bulb stays <b>OFF</b>! <b>Red Phosphorus</b> is a poor conductor of electricity (insulator).',
      noteIdle: '<b>Red Phosphorus</b> is a dull reddish-brown non-metal (used on matchbox striking strips). Test it with the <b>hammer</b> and <b>circuit</b>.'
    },
    graphite: {
      name: 'Graphite (Carbon)',
      appear: 'Dark grey-silver sheen',
      lustre: 'Slightly lustrous',
      conducts: true,
      color: 0x3b414c,
      hex: '#3b414c',
      roughness: 0.34,
      metalness: 0.42,
      noteHammer: '<b>Graphite</b> (the carbon core inside pencils) is still <b>brittle</b> — striking it snaps and crumbles it instead of bending it like a metal!',
      noteCircuit: 'The bulb glows <b>BRIGHTLY!</b> <b>Graphite (Carbon)</b> is a famous NCERT exception: although it is a non-metal, it is a <b>good conductor of electricity</b>!',
      noteIdle: '<b>Graphite</b> is a crystalline form of carbon used in pencil leads. Test both the <b>hammer</b> and the <b>bulb circuit</b> to discover its famous exception!'
    }
  };

  // World constants matching Class 6 wooden lab bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  // Tab 1 positions
  var SAMPLE_X = -1.25;
  var PAD_TOP_Y = 0.14;
  var CIRCUIT_X = 1.85;
  var HAMMER_HANDLE_LEN = 2.15;
  var HAMMER_PIVOT_X = SAMPLE_X + HAMMER_HANDLE_LEN;
  var HAMMER_PIVOT_Y = PAD_TOP_Y + 0.62;
  var HAMMER_POISED_ANG = -0.78;
  var HAMMER_STRIKE_ANG = -0.10;

  // Tab 2 positions
  var JAR_X = -1.40;
  var JAR_RIM_Y = 2.28;
  var LID_REST_X = -1.88;
  var LID_REST_Y = 0.03;
  var LID_REST_Z = -1.44;
  var LID_SEAL_Y = JAR_RIM_Y + 0.03;
  var PLATE_X = 1.78;
  var PLATE_TOP_Y = 0.14;
  var LITMUS_BLUE_X = PLATE_X - 0.74;
  var LITMUS_RED_X  = PLATE_X + 0.74;
  var DROPPER_REST_Y = 2.86;
  var DROPPER_CLEAR_Y = 3.42;
  var DROPPER_DIP_Y = 1.48;
  var DROPPER_TIP_OFFSET = 1.03;

  // Per-tab logical state
  var phy = {
    sample: 'sulfur',
    crumbled: false,
    bulbOn: false,
    lastTest: null, // 'hammer' | 'circuit' | null
    testedHammer: {},
    testedCircuit: {},
    log: {} // key -> { name, hammer, circuit, conducts }
  };

  var ox = {
    stage: 'ready', // 'ready' | 'burning' | 'gas' | 'dissolving' | 'dropping' | 'done'
    gasDensity: 0,
    waterLevel: 0,
    mixBlue: 0,
    mixRed: 0
  };

  // Shared 3D engine state
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var physicalGroup, oxideGroup;

  // Tab 1 3D objects
  var sampleIntactGroup, sampleCrumbGroup, crumbMeshes = [];
  var hammerPivot, hammerGlowMat;
  var shockRingMesh, shockRingMat;
  var circuitGroup, bulbGlassMat, bulbFilMat, bulbGlowMesh, bulbGlowMat, bulbLight;
  var probeArmL, probeArmR, wirePulseMat;
  var leadWireL, leadWireR, leadMatL, leadMatR, lastWireReach = -1;
  var hoveredTarget = null; // 'hammer' | 'circuit' | 'dropper' | null

  // Tab 2 3D objects
  var jarLidMesh, spoonGroup, sulfurMoundMesh;
  var flameGroup, flameOuterMat, flameInnerMat, flameLight;
  var gasCloudMesh, gasCloudMat, gasPuffs = [];
  var jarWaterMesh, jarWaterMat;
  var waterBeakerPivot, beakerWaterMesh, beakerMeniscusMesh, pourStreamMesh, pourSplashMesh, pourSplashMat;
  var pumpBubbles = [];
  var dropperGroup, bulbGroup, dropperLiquidMat, dropperMeniscusMat, dropperHighlightMat;
  var dropperCapLiqMesh, dropperShoulderLiqMesh, dropperBarrelLiqMesh, dropperLiqTopMesh;
  var blueStripCanvas, blueStripTex, redStripCanvas, redStripTex;
  var paperImg = null;
  var sharedDropGeo = null;
  var activeDrops = [];

  // Animations
  var phyAnim = {
    mode: 'idle', // 'idle' | 'hammer' | 'circuit'
    t: 0,
    hitDone: false,
    shockT: -1,
    probeT: 0 // 0 = retracted, 1 = clamped on sample
  };

  var oxAnim = {
    phase: 'idle', // 'idle' | 'burn' | 'openLid' | 'pourWater' | 'moveToJar' | 'dipIntoJar' | 'pumpFromJar' | 'liftFromJar' | 'moveBlue' | 'squeezeBlue' | 'moveRed' | 'squeezeRed' | 'returnCenter'
    t: 0,
    dropperX: PLATE_X,
    dropperY: DROPPER_REST_Y,
    dropperFromX: PLATE_X,
    dropperToX: PLATE_X,
    dropperFromY: DROPPER_REST_Y,
    dropperToY: DROPPER_REST_Y,
    dropperFill: 0,
    squeeze: 0,
    dropsFired: 0
  };
  var clockTime = 0;

  // Orbit camera state
  var DEFAULT_CAM = { theta: 0.14, phi: 1.10, radius: 9.8, ty: 1.48 };
  var targetVec = new THREE.Vector3(0, DEFAULT_CAM.ty, 0);
  var cam = {
    theta: DEFAULT_CAM.theta, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radius, ty: DEFAULT_CAM.ty,
    tTheta: DEFAULT_CAM.theta, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radius, tTy: DEFAULT_CAM.ty
  };

  // Pointer & raycaster
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null; // 'orbit' | 'pinch' | 'clickCandidate' | null
  var downTarget = null;
  var downPos = { x: 0, y: 0 };
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;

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

  function easeInOutCubic(u) {
    u = LAB.clamp(u, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbaStr(rgb, a) {
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + LAB.clamp(a, 0, 1).toFixed(3) + ')';
  }

  /* ───────────────────────── Nano Banana Texture Loader + Procedural Fallbacks ───────────────────────── */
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
    ctx.fillStyle = '#875732';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(4032026);
    for (var p = 0; p < 5; p++) {
      var py = p * (h / 5);
      ctx.fillStyle = p % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,225,188,0.04)';
      ctx.fillRect(0, py, w, h / 5);
      ctx.fillStyle = 'rgba(42,20,8,0.20)';
      ctx.fillRect(0, py, w, 2);
    }
    for (var i = 0; i < 320; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(46,22,8,0.09)' : 'rgba(196,142,92,0.08)';
      ctx.fillRect(0, rand() * h, w, 1 + rand() * 2.5);
    }
  }

  function makeFallbackCeramic(ctx, w, h) {
    ctx.fillStyle = '#f6f8fb';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(40333);
    for (var i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(148,163,184,0.12)';
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }

  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#eaf0f6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148,163,184,0.28)';
    for (var x = 128; x < w; x += 128) ctx.fillRect(x, 0, 2, h);
  }

  function makeFallbackHammerWood(ctx, w, h) {
    ctx.fillStyle = '#b4834e';
    ctx.fillRect(0, 0, w, h);
    var r = seeded(771);
    for (var i = 0; i < 180; i++) {
      ctx.fillStyle = r() > 0.5 ? 'rgba(84,48,18,0.16)' : 'rgba(222,182,126,0.14)';
      ctx.fillRect(r() * w, 0, 2 + r() * 5, h);
    }
  }

  function makeFallbackHammerSteel(ctx, w, h) {
    ctx.fillStyle = '#565d66';
    ctx.fillRect(0, 0, w, h);
    var r = seeded(883);
    for (var i = 0; i < 420; i++) {
      var v = Math.floor(70 + r() * 44);
      ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 4) + ')';
      ctx.fillRect(r() * w, r() * h, 4 + r() * 14, 4 + r() * 14);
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

  /* ───────────────────────── Clean Radial Gradient Litmus Strips (Tab 2) ───────────────────────── */
  function paintPaperStrip(canvas, tex, baseHex, stainHex, mixAmt, labelTxt) {
    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    if (paperImg) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.85;
      ctx.drawImage(paperImg, 0, 0, w, h);
      ctx.restore();
    } else {
      var rand = seeded(12345);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (var i = 0; i < 180; i++) ctx.fillRect(rand() * w, rand() * h, 6, 1.5);
    }

    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    // Smooth radial stain using same-RGB transparent outer stop (clean edge, no dark halo)
    if (mixAmt > 0.01) {
      var u = 1 - Math.pow(1 - LAB.clamp(mixAmt, 0, 1), 3);
      var cx = w * 0.5, cy = h * 0.5;
      var rx = w * (0.09 + 0.25 * u);
      var ry = h * (0.16 + 0.30 * u);
      var unchanged = stainHex.toLowerCase() === baseHex.toLowerCase();
      var rgb = hexToRgb(stainHex);
      if (unchanged) {
        rgb = { r: Math.round(rgb.r * 0.84), g: Math.round(rgb.g * 0.84), b: Math.round(rgb.b * 0.84) };
      }
      var maxAlpha = unchanged ? (0.30 * u) : (0.96 * Math.min(1, u * 1.15));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      var grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      grad.addColorStop(0.00, rgbaStr(rgb, maxAlpha));
      grad.addColorStop(0.45, rgbaStr(rgb, maxAlpha * 0.90));
      grad.addColorStop(0.76, rgbaStr(rgb, maxAlpha * 0.42));
      grad.addColorStop(1.00, rgbaStr(rgb, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (paperImg) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.22;
        ctx.drawImage(paperImg, 0, 0, w, h);
        ctx.restore();
      }
    }

    if (labelTxt) {
      ctx.save();
      ctx.font = '800 22px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,255,255,0.74)';
      ctx.fillText(labelTxt, 20, h * 0.5);
      ctx.restore();
    }
    tex.needsUpdate = true;
  }

  function refreshLitmusStrips() {
    if (!blueStripCanvas || !redStripCanvas) return;
    paintPaperStrip(blueStripCanvas, blueStripTex, '#2474d6', '#d92648', ox.mixBlue, 'BLUE');
    paintPaperStrip(redStripCanvas,  redStripTex,  '#d92648', '#d92648', ox.mixRed,  'RED');
  }

  /* ───────────────────────── Shared Studio Backdrop & Class 6 Wooden Lab Bench ───────────────────────── */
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

  function makePorcelainPlate(ceramicPair, w, d) {
    var g = new THREE.Group();
    var mat = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo,
      bumpMap: ceramicPair.bump,
      bumpScale: 0.004,
      roughness: 0.24,
      metalness: 0.06
    });
    var base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), mat);
    base.position.y = 0.06;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    var rimH = 0.04, rimT = 0.10;
    [
      { rw: w, rd: rimT, x: 0, z: d / 2 - rimT / 2 },
      { rw: w, rd: rimT, x: 0, z: -d / 2 + rimT / 2 },
      { rw: rimT, rd: d - rimT * 2, x: w / 2 - rimT / 2, z: 0 },
      { rw: rimT, rd: d - rimT * 2, x: -w / 2 + rimT / 2, z: 0 }
    ].forEach(function (r) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(r.rw, rimH, r.rd), mat);
      m.position.set(r.x, 0.12 + rimH / 2, r.z);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });

    return g;
  }

  /* ───────────────────────── Tab 1 Builders: Nano Banana Hammer, Non-Metal Samples, Bulb Circuit ───────────────────────── */
  function buildHammer(hammerWoodPair, hammerSteelPair) {
    var pivot = new THREE.Group();

    var woodMat = new THREE.MeshStandardMaterial({
      map: hammerWoodPair.albedo,
      bumpMap: hammerWoodPair.bump,
      bumpScale: 0.010,
      color: 0xffffff,
      roughness: 0.58,
      metalness: 0.03
    });
    var forgedSteelMat = new THREE.MeshStandardMaterial({
      map: hammerSteelPair.albedo,
      bumpMap: hammerSteelPair.bump,
      bumpScale: 0.012,
      color: 0xd8e1ec,
      metalness: 0.36,
      roughness: 0.42
    });
    var polishedFaceMat = new THREE.MeshStandardMaterial({
      map: hammerSteelPair.albedo,
      color: 0xe6edf5,
      metalness: 0.50,
      roughness: 0.24
    });

    // Ergonomic sculpted hickory handle along local -X
    var handlePts = [];
    var hSegs = 24;
    for (var i = 0; i <= hSegs; i++) {
      var u = i / hSegs;
      var y = u * HAMMER_HANDLE_LEN;
      var r;
      if (u < 0.03) {
        r = 0.03 + (u / 0.03) * 0.115;
      } else if (u < 0.34) {
        var g1 = (u - 0.03) / 0.31;
        r = 0.145 - Math.sin(g1 * Math.PI * 0.5) * 0.022;
      } else if (u < 0.78) {
        var g2 = (u - 0.34) / 0.44;
        r = 0.123 - Math.sin(g2 * Math.PI) * 0.024;
      } else {
        var g3 = (u - 0.78) / 0.22;
        r = 0.123 + g3 * 0.014;
      }
      handlePts.push(new THREE.Vector2(r, y));
    }
    var handleMesh = new THREE.Mesh(new THREE.LatheGeometry(handlePts, 24), woodMat);
    handleMesh.rotation.z = Math.PI / 2;
    handleMesh.scale.set(1.0, 1.0, 0.70);
    handleMesh.castShadow = true;
    handleMesh.receiveShadow = true;
    pivot.add(handleMesh);

    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.140, 0.132, 0.10, 20), forgedSteelMat);
    collar.rotation.z = Math.PI / 2;
    collar.scale.set(1.0, 1.0, 0.72);
    collar.position.x = -HAMMER_HANDLE_LEN + 0.22;
    collar.castShadow = true;
    pivot.add(collar);

    var head = new THREE.Group();
    head.position.set(-HAMMER_HANDLE_LEN, 0, 0);

    var cheek = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.34), forgedSteelMat);
    cheek.castShadow = true;
    cheek.receiveShadow = true;
    head.add(cheek);

    [-1, 1].forEach(function (side) {
      var plate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.03), forgedSteelMat);
      plate.position.z = side * 0.175;
      head.add(plate);
    });

    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.160, 0.18, 24), forgedSteelMat);
    neck.position.y = -0.25;
    neck.castShadow = true;
    head.add(neck);

    var poll = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.170, 0.10, 24), forgedSteelMat);
    poll.position.y = -0.38;
    poll.castShadow = true;
    head.add(poll);

    var face = new THREE.Mesh(new THREE.CylinderGeometry(0.166, 0.156, 0.04, 24), polishedFaceMat);
    face.position.y = -0.43;
    face.castShadow = true;
    head.add(face);

    var clawShape = new THREE.Shape();
    clawShape.moveTo(-0.15, 0.12);
    clawShape.quadraticCurveTo(-0.14, 0.36, 0.04, 0.48);
    clawShape.quadraticCurveTo(0.24, 0.56, 0.46, 0.47);
    clawShape.lineTo(0.42, 0.40);
    clawShape.quadraticCurveTo(0.24, 0.45, 0.13, 0.33);
    clawShape.quadraticCurveTo(0.09, 0.24, 0.14, 0.12);
    clawShape.closePath();

    var clawGeo = new THREE.ExtrudeGeometry(clawShape, {
      depth: 0.092,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.014,
      bevelSegments: 2,
      curveSegments: 16
    });
    [-0.132, 0.040].forEach(function (zPos) {
      var prong = new THREE.Mesh(clawGeo, forgedSteelMat);
      prong.position.z = zPos;
      prong.castShadow = true;
      prong.receiveShadow = true;
      head.add(prong);
    });

    // Subtle gold hover highlight ring around hammer head
    hammerGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffc20e,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    var glowRing = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.29, 28), hammerGlowMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = -0.44;
    head.add(glowRing);

    pivot.add(head);

    // Padded invisible hitbox for easy clicking
    var hit = new THREE.Mesh(
      new THREE.BoxGeometry(HAMMER_HANDLE_LEN + 0.9, 1.15, 0.72),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.set(-HAMMER_HANDLE_LEN * 0.55, 0.02, 0);
    pivot.add(hit);

    pivot.traverse(function (o) { o.userData.clickType = 'hammer'; });
    return pivot;
  }

  function rebuildSampleMeshes() {
    if (!sampleIntactGroup || !sampleCrumbGroup) return;
    while (sampleIntactGroup.children.length) sampleIntactGroup.remove(sampleIntactGroup.children[0]);
    while (sampleCrumbGroup.children.length) sampleCrumbGroup.remove(sampleCrumbGroup.children[0]);
    crumbMeshes = [];

    var smp = SAMPLES[phy.sample];
    var mat = new THREE.MeshStandardMaterial({
      color: smp.color,
      roughness: smp.roughness,
      metalness: smp.metalness
    });

    // Intact 3D sample geometry tailored to each non-metal
    if (phy.sample === 'graphite') {
      // Sleek hexagonal graphite pencil-lead rod + block
      var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.05, 6), mat);
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0, 0.20, 0);
      rod.castShadow = true; rod.receiveShadow = true;
      sampleIntactGroup.add(rod);

      var rod2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.85, 6), mat);
      rod2.rotation.z = Math.PI / 2;
      rod2.rotation.y = 0.25;
      rod2.position.set(0.06, 0.12, 0.28);
      rod2.castShadow = true;
      sampleIntactGroup.add(rod2);
    } else if (phy.sample === 'iodine') {
      // Lustrous dark violet-grey faceted crystals cluster
      var specs = [
        [0, 0.26, 0, 0.34, 0.50, 0.32, 0.15, 0.4, 0.1],
        [-0.24, 0.18, 0.16, 0.22, 0.34, 0.22, -0.3, 0.9, 0.2],
        [0.24, 0.20, -0.12, 0.24, 0.38, 0.22, 0.25, -0.5, -0.2],
        [0.14, 0.16, 0.24, 0.20, 0.28, 0.20, -0.15, 1.2, 0.3]
      ];
      specs.forEach(function (s) {
        var cry = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), mat);
        cry.scale.set(s[3], s[4], s[5]);
        cry.position.set(s[0], s[1], s[2]);
        cry.rotation.set(s[6], s[7], s[8]);
        cry.castShadow = true; cry.receiveShadow = true;
        sampleIntactGroup.add(cry);
      });
    } else {
      // Sulfur / Coal / Red Phosphorus chunky faceted mineral lumps
      var lumps = [
        [0, 0.26, 0, 0.44, 0.30, 0.38, 0.2, 0.4],
        [-0.22, 0.18, 0.18, 0.24, 0.20, 0.22, 0.8, 1.1],
        [0.24, 0.16, -0.14, 0.22, 0.18, 0.24, -0.4, 0.6],
        [0.08, 0.14, 0.26, 0.18, 0.14, 0.18, 0.5, -0.9]
      ];
      lumps.forEach(function (l) {
        var m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat);
        m.scale.set(l[3], l[4], l[5]);
        m.position.set(l[0], l[1], l[2]);
        m.rotation.set(l[6], l[7], 0.2);
        m.castShadow = true; m.receiveShadow = true;
        sampleIntactGroup.add(m);
      });
    }

    // Crumbled brittle fragments + powder dust (revealed upon hammer strike!)
    var rand = seeded(phy.sample.charCodeAt(0) * 97 + 13);
    for (var i = 0; i < 16; i++) {
      var ang = (i / 16) * Math.PI * 2 + (rand() - 0.5) * 0.45;
      var dist = 0.14 + rand() * 0.68;
      var sz = 0.055 + rand() * 0.085;
      var geo = i % 3 === 0 ? new THREE.TetrahedronGeometry(sz, 0) : new THREE.DodecahedronGeometry(sz, 0);
      var frag = new THREE.Mesh(geo, mat);
      var tx = Math.cos(ang) * dist;
      var tz = Math.sin(ang) * dist * 0.85;
      frag.position.set(tx, sz * 0.62, tz);
      frag.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      frag.scale.set(1.1, 0.65 + rand() * 0.4, 1.0);
      frag.castShadow = true; frag.receiveShadow = true;
      frag.userData.targetX = tx;
      frag.userData.targetZ = tz;
      frag.userData.targetY = sz * 0.58;
      sampleCrumbGroup.add(frag);
      crumbMeshes.push(frag);
    }

    // Fine scattered powder patch under the fragments
    var powder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.72, 0.018, 24),
      new THREE.MeshStandardMaterial({ color: smp.color, roughness: 0.96, metalness: 0.02, transparent: true, opacity: 0.68 })
    );
    powder.position.y = 0.01;
    powder.receiveShadow = true;
    sampleCrumbGroup.add(powder);

    sampleIntactGroup.visible = !phy.crumbled;
    sampleCrumbGroup.visible = phy.crumbled;
  }

  function buildCircuitStation() {
    var g = new THREE.Group();
    g.position.set(CIRCUIT_X, 0, 0);

    // Compact wooden/slate circuit board base
    var base = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.14, 2.25),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.12 })
    );
    base.position.y = 0.07;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    // Twin battery cell pack on back half (z = -0.52)
    var batBodyMat = new THREE.MeshStandardMaterial({ color: 0x0f3b72, roughness: 0.35, metalness: 0.25 });
    var batGoldMat = new THREE.MeshStandardMaterial({ color: 0xf5b81d, roughness: 0.28, metalness: 0.65 });
    var brassMat   = new THREE.MeshStandardMaterial({ color: 0xd9a838, roughness: 0.26, metalness: 0.78 });

    [-0.18, 0.22].forEach(function (bz) {
      var cell = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.05, 24), batBodyMat);
      cell.rotation.z = Math.PI / 2;
      cell.position.set(0.1, 0.34, -0.55 + bz);
      cell.castShadow = true;
      g.add(cell);

      var band = new THREE.Mesh(new THREE.CylinderGeometry(0.183, 0.183, 0.26, 24), batGoldMat);
      band.rotation.z = Math.PI / 2;
      band.position.set(-0.24, 0.34, -0.55 + bz);
      g.add(band);

      var nub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 16), brassMat);
      nub.rotation.z = Math.PI / 2;
      nub.position.set(-0.46, 0.34, -0.55 + bz);
      g.add(nub);
    });

    // Battery cradle ends
    var cradleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
    [-0.48, 0.66].forEach(function (cx) {
      var wall = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.86), cradleMat);
      wall.position.set(cx, 0.32, -0.53);
      wall.castShadow = true;
      g.add(wall);
    });

    // Incandescent lab bulb holder on front half (z = +0.52)
    var socketBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.42, 0.16, 28),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.25 })
    );
    socketBase.position.set(0.15, 0.22, 0.52);
    socketBase.castShadow = true;
    g.add(socketBase);

    var brassCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.21, 0.26, 24), brassMat);
    brassCollar.position.set(0.15, 0.42, 0.52);
    brassCollar.castShadow = true;
    g.add(brassCollar);

    bulbGlassMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xffc83d,
      emissiveIntensity: 0.0,
      roughness: 0.10,
      metalness: 0.08,
      transparent: true,
      opacity: 0.46
    });
    var bulbGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 22), bulbGlassMat);
    bulbGlobe.position.set(0.15, 0.84, 0.52);
    bulbGlobe.castShadow = true;
    bulbGlobe.renderOrder = 3;
    g.add(bulbGlobe);

    // Visible tungsten filament arch inside bulb
    bulbFilMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0xffdd55,
      emissiveIntensity: 0.0,
      roughness: 0.3
    });
    var fil = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 10, 20, Math.PI), bulbFilMat);
    fil.position.set(0.15, 0.78, 0.52);
    g.add(fil);

    // Warm halo + point light when graphite conducts!
    bulbGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffe066,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    bulbGlowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.64, 24, 18), bulbGlowMat);
    bulbGlowMesh.position.set(0.15, 0.84, 0.52);
    bulbGlowMesh.renderOrder = 4;
    g.add(bulbGlowMesh);

    bulbLight = new THREE.PointLight(0xffd24c, 0, 5.5);
    bulbLight.position.set(0.15, 1.05, 0.52);
    g.add(bulbLight);

    // Binding posts (+ red, - black)
    var redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 });
    var blkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.46 });
    var postR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 14), redMat);
    postR.position.set(-0.88, 0.24, -0.45);
    g.add(postR);
    var postB = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 14), blkMat);
    postB.position.set(-0.88, 0.24, 0.45);
    g.add(postB);

    // Internal connecting wires on circuit board (battery -> bulb, battery -> red post, bulb -> black post)
    wirePulseMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xffc20e,
      emissiveIntensity: 0.0,
      roughness: 0.35
    });
    var boardBlkWireMat = new THREE.MeshStandardMaterial({
      color: 0x18202c,
      emissive: 0xffc20e,
      emissiveIntensity: 0.0,
      roughness: 0.42
    });
    var intWirePts = [
      new THREE.Vector3(0.66, 0.30, -0.50),
      new THREE.Vector3(0.95, 0.28, -0.20),
      new THREE.Vector3(0.95, 0.26, 0.32),
      new THREE.Vector3(0.52, 0.24, 0.52)
    ];
    var intWire = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(intWirePts), 24, 0.028, 8, false),
      wirePulseMat
    );
    intWire.castShadow = true;
    g.add(intWire);

    var batToRedPostPts = [
      new THREE.Vector3(-0.48, 0.32, -0.53),
      new THREE.Vector3(-0.66, 0.24, -0.56),
      new THREE.Vector3(-0.88, 0.22, -0.45)
    ];
    var batToRedWire = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(batToRedPostPts), 16, 0.028, 8, false),
      wirePulseMat
    );
    batToRedWire.castShadow = true;
    g.add(batToRedWire);

    var bulbToBlkPostPts = [
      new THREE.Vector3(-0.20, 0.22, 0.52),
      new THREE.Vector3(-0.56, 0.20, 0.56),
      new THREE.Vector3(-0.88, 0.22, 0.45)
    ];
    var bulbToBlkWire = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bulbToBlkPostPts), 16, 0.028, 8, false),
      boardBlkWireMat
    );
    bulbToBlkWire.castShadow = true;
    g.add(bulbToBlkWire);

    // Articulated probe lead arms (reach left from circuit board to clamp the sample at SAMPLE_X)
    function makeProbeArm(zStart, wireCol) {
      var arm = new THREE.Group();
      arm.position.set(-0.88, 0.26, zStart);
      var wMat = new THREE.MeshStandardMaterial({ color: wireCol, roughness: 0.42 });
      var grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.46, 14), wMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(-0.42, 0, 0);
      grip.castShadow = true;
      arm.add(grip);

      var tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.28, 12), brassMat);
      tip.rotation.z = Math.PI / 2;
      tip.position.set(-0.78, 0, 0);
      tip.castShadow = true;
      arm.add(tip);

      // Snug strain-relief boot where flexible test lead wire plugs into probe handle
      var boot = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.12, 12), wMat);
      boot.rotation.z = Math.PI / 2;
      boot.position.set(-0.16, 0, 0);
      boot.castShadow = true;
      arm.add(boot);
      return arm;
    }
    probeArmL = makeProbeArm(-0.45, 0xdc2626);
    probeArmR = makeProbeArm(0.45, 0x1e293b);
    g.add(probeArmL);
    g.add(probeArmR);

    // Flexible insulated test lead cables connecting Red & Black binding posts to the moving probes
    leadMatL = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xffc20e,
      emissiveIntensity: 0.0,
      roughness: 0.38
    });
    leadMatR = new THREE.MeshStandardMaterial({
      color: 0x18202c,
      emissive: 0xffc20e,
      emissiveIntensity: 0.0,
      roughness: 0.42
    });
    leadWireL = new THREE.Mesh(new THREE.BufferGeometry(), leadMatL);
    leadWireL.castShadow = true;
    leadWireR = new THREE.Mesh(new THREE.BufferGeometry(), leadMatR);
    leadWireR.castShadow = true;
    g.add(leadWireL);
    g.add(leadWireR);
    lastWireReach = -1;
    updateLeadWires(0);

    g.traverse(function (o) { o.userData.clickType = 'circuit'; });
    return g;
  }

  function updateLeadWires(reach) {
    if (!leadWireL || !leadWireR || !probeArmL || !probeArmR) return;
    if (Math.abs(reach - lastWireReach) < 0.002) return;
    lastWireReach = reach;

    function buildLeadGeo(zPost, armX, armZ, side) {
      var tailX = armX - 0.14;
      var dx = tailX - (-0.88);
      var pts = [
        new THREE.Vector3(-0.88, 0.29, zPost),
        new THREE.Vector3(-0.88 + dx * 0.22, 0.27 - 0.04 * reach, zPost + side * (0.14 + 0.08 * (1 - reach))),
        new THREE.Vector3(-0.88 + dx * 0.52, 0.19 - 0.07 * reach, (zPost + armZ) * 0.5 + side * (0.24 - 0.04 * reach)),
        new THREE.Vector3(-0.88 + dx * 0.80, 0.24, armZ + side * (0.10 - 0.03 * reach)),
        new THREE.Vector3(tailX, 0.26, armZ)
      ];
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.031, 10, false);
    }

    var armLX = -0.88 - reach * 1.32;
    var armLZ = -0.45 + reach * 0.32;
    var armRX = -0.88 - reach * 1.32;
    var armRZ =  0.45 - reach * 0.32;

    if (leadWireL.geometry) leadWireL.geometry.dispose();
    leadWireL.geometry = buildLeadGeo(-0.45, armLX, armLZ, -1);

    if (leadWireR.geometry) leadWireR.geometry.dispose();
    leadWireR.geometry = buildLeadGeo(0.45, armRX, armRZ, 1);
  }

  function buildPhysicalGroup(ceramicPair, hammerWoodPair, hammerSteelPair) {
    var g = new THREE.Group();

    // Ceramic test pad at SAMPLE_X
    var pad = makePorcelainPlate(ceramicPair, 2.55, 2.15);
    pad.position.set(SAMPLE_X, 0, 0);
    g.add(pad);

    sampleIntactGroup = new THREE.Group();
    sampleIntactGroup.position.set(SAMPLE_X, PAD_TOP_Y, 0);
    g.add(sampleIntactGroup);

    sampleCrumbGroup = new THREE.Group();
    sampleCrumbGroup.position.set(SAMPLE_X, PAD_TOP_Y, 0);
    sampleCrumbGroup.visible = false;
    g.add(sampleCrumbGroup);

    rebuildSampleMeshes();

    // 3D Nano Banana claw hammer poised over sample pad
    hammerPivot = buildHammer(hammerWoodPair, hammerSteelPair);
    hammerPivot.position.set(HAMMER_PIVOT_X, HAMMER_PIVOT_Y, 0);
    hammerPivot.rotation.z = HAMMER_POISED_ANG;
    g.add(hammerPivot);

    // Impact shockwave ring
    shockRingMat = new THREE.MeshBasicMaterial({
      color: 0xdc143c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    shockRingMesh = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.28, 32), shockRingMat);
    shockRingMesh.rotation.x = -Math.PI / 2;
    shockRingMesh.position.set(SAMPLE_X, PAD_TOP_Y + 0.02, 0);
    shockRingMesh.visible = false;
    g.add(shockRingMesh);

    // 3D Electrical Circuit Station
    circuitGroup = buildCircuitStation();
    g.add(circuitGroup);

    return g;
  }

  /* ───────────────────────── Tab 2 Builders: Sulfur Gas Jar, Deflagrating Spoon, Litmus Plate & Classic Eye Dropper ───────────────────────── */
  function buildEyeDropper() {
    var root = new THREE.Group();

    // Classic laboratory glass eye dropper: ZERO text, black rubber squeeze bulb with 6 ridges, clear glass barrel with liquid
    var glassPts = [
      new THREE.Vector2(0.024, -1.03),
      new THREE.Vector2(0.036, -1.03),
      new THREE.Vector2(0.046, -0.68),
      new THREE.Vector2(0.068, -0.56),
      new THREE.Vector2(0.112, -0.46),
      new THREE.Vector2(0.138, -0.36),
      new THREE.Vector2(0.138,  0.58),
      new THREE.Vector2(0.114,  0.58),
      new THREE.Vector2(0.114, -0.35),
      new THREE.Vector2(0.032, -0.68),
      new THREE.Vector2(0.024, -1.03)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var glassTube = new THREE.Mesh(new THREE.LatheGeometry(glassPts, 32), glassMat);
    glassTube.castShadow = true;
    glassTube.renderOrder = 3;
    root.add(glassTube);

    var edgeGlassMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8, roughness: 0.18, metalness: 0.25, transparent: true, opacity: 0.55
    });
    var tipRim = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.006, 10, 20), edgeGlassMat);
    tipRim.rotation.x = Math.PI / 2;
    tipRim.position.y = -1.03;
    root.add(tipRim);

    dropperLiquidMat = new THREE.MeshStandardMaterial({
      color: 0xbde0fb,
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.80
    });
    dropperMeniscusMat = new THREE.MeshStandardMaterial({
      color: 0xd6ecfe, roughness: 0.10, metalness: 0.06, transparent: true, opacity: 0.90
    });

    // 3-stage inner liquid column (capillary -> tapered shoulder -> straight barrel) for clean pumping animation
    var capGeo = new THREE.CylinderGeometry(0.029, 0.021, 0.30, 20);
    capGeo.translate(0, 0.15, 0);
    dropperCapLiqMesh = new THREE.Mesh(capGeo, dropperLiquidMat);
    dropperCapLiqMesh.position.y = -0.96;
    dropperCapLiqMesh.renderOrder = 2;
    dropperCapLiqMesh.visible = false;
    root.add(dropperCapLiqMesh);

    var shGeo = new THREE.CylinderGeometry(0.106, 0.029, 0.31, 24);
    shGeo.translate(0, 0.155, 0);
    dropperShoulderLiqMesh = new THREE.Mesh(shGeo, dropperLiquidMat);
    dropperShoulderLiqMesh.position.y = -0.66;
    dropperShoulderLiqMesh.renderOrder = 2;
    dropperShoulderLiqMesh.visible = false;
    root.add(dropperShoulderLiqMesh);

    var barGeo = new THREE.CylinderGeometry(0.108, 0.108, 0.54, 24);
    barGeo.translate(0, 0.27, 0);
    dropperBarrelLiqMesh = new THREE.Mesh(barGeo, dropperLiquidMat);
    dropperBarrelLiqMesh.position.y = -0.35;
    dropperBarrelLiqMesh.renderOrder = 2;
    dropperBarrelLiqMesh.visible = false;
    root.add(dropperBarrelLiqMesh);

    dropperLiqTopMesh = new THREE.Mesh(new THREE.CircleGeometry(0.108, 24), dropperMeniscusMat);
    dropperLiqTopMesh.rotation.x = -Math.PI / 2;
    dropperLiqTopMesh.position.y = -0.35;
    dropperLiqTopMesh.renderOrder = 2;
    dropperLiqTopMesh.visible = false;
    root.add(dropperLiqTopMesh);

    bulbGroup = new THREE.Group();
    bulbGroup.position.y = 0.54;
    root.add(bulbGroup);

    var bulbPts = [
      new THREE.Vector2(0.140, -0.02),
      new THREE.Vector2(0.215, -0.02),
      new THREE.Vector2(0.222,  0.03),
      new THREE.Vector2(0.208,  0.07),
      new THREE.Vector2(0.186,  0.10),
      new THREE.Vector2(0.172,  0.34),
      new THREE.Vector2(0.156,  0.54),
      new THREE.Vector2(0.132,  0.63),
      new THREE.Vector2(0.086,  0.685),
      new THREE.Vector2(0.001,  0.705)
    ];
    var rubberMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.44, metalness: 0.10 });
    var bulbMesh = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 32), rubberMat);
    bulbMesh.castShadow = true; bulbMesh.receiveShadow = true;
    bulbGroup.add(bulbMesh);

    var recessMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.136, 0.210, 28),
      new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.85, side: THREE.DoubleSide })
    );
    recessMesh.rotation.x = Math.PI / 2;
    recessMesh.position.y = -0.022;
    bulbGroup.add(recessMesh);

    // 6 vertical grip ridges
    var ridgeGeo = new THREE.CylinderGeometry(0.011, 0.013, 0.42, 8);
    for (var k = 0; k < 6; k++) {
      var ang = (k / 6) * Math.PI * 2;
      var ridge = new THREE.Mesh(ridgeGeo, rubberMat);
      ridge.position.set(Math.cos(ang) * 0.165, 0.34, Math.sin(ang) * 0.165);
      ridge.rotation.z = Math.cos(ang) * 0.06;
      ridge.rotation.x = -Math.sin(ang) * 0.06;
      bulbGroup.add(ridge);
    }

    dropperHighlightMat = new THREE.MeshBasicMaterial({
      color: 0xffc20e, transparent: true, opacity: 0.0, side: THREE.DoubleSide
    });
    var glowRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 32), dropperHighlightMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.01;
    bulbGroup.add(glowRing);

    var hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.28, 2.40, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = 0.12;
    root.add(hitMesh);

    root.traverse(function (o) { o.userData.clickType = 'dropper'; });
    root.position.set(PLATE_X, DROPPER_REST_Y, 0);
    return root;
  }

  function setDropperFill(fill) {
    fill = LAB.clamp(fill, 0, 1);
    oxAnim.dropperFill = fill;
    if (!dropperCapLiqMesh || !dropperShoulderLiqMesh || !dropperBarrelLiqMesh || !dropperLiqTopMesh) return;

    var capU = LAB.clamp(fill / 0.22, 0, 1);
    dropperCapLiqMesh.visible = capU > 0.01;
    dropperCapLiqMesh.scale.y = Math.max(0.01, capU);

    var shU = LAB.clamp((fill - 0.20) / 0.25, 0, 1);
    dropperShoulderLiqMesh.visible = shU > 0.01;
    dropperShoulderLiqMesh.scale.set(0.32 + 0.68 * shU, Math.max(0.01, shU), 0.32 + 0.68 * shU);

    var barU = LAB.clamp((fill - 0.44) / 0.56, 0, 1);
    dropperBarrelLiqMesh.visible = barU > 0.01;
    dropperBarrelLiqMesh.scale.y = Math.max(0.01, barU);

    dropperLiqTopMesh.visible = barU > 0.02;
    dropperLiqTopMesh.position.y = -0.35 + 0.54 * barU + 0.002;
  }

  function buildWaterBeaker() {
    // Pivot sits at the beaker's left pouring lip so tilting pours straight down into the gas jar mouth
    var pivot = new THREE.Group();

    var bodyGroup = new THREE.Group();
    // Beaker center sits right (+0.45) and below (-0.94) its left pouring lip
    bodyGroup.position.set(0.45, -0.94, 0);
    pivot.add(bodyGroup);

    var bPts = [
      new THREE.Vector2(0.001, 0.00),
      new THREE.Vector2(0.38,  0.00),
      new THREE.Vector2(0.42,  0.05),
      new THREE.Vector2(0.42,  0.88),
      new THREE.Vector2(0.47,  0.94),
      new THREE.Vector2(0.44,  0.96),
      new THREE.Vector2(0.38,  0.90),
      new THREE.Vector2(0.38,  0.06),
      new THREE.Vector2(0.001, 0.06)
    ];
    var bGlassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var beakerGlass = new THREE.Mesh(new THREE.LatheGeometry(bPts, 32), bGlassMat);
    beakerGlass.castShadow = true;
    beakerGlass.renderOrder = 4;
    bodyGroup.add(beakerGlass);

    // Subtle glass rim highlight
    var bRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.445, 0.014, 8, 32),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.25, transparent: true, opacity: 0.6 })
    );
    bRim.rotation.x = Math.PI / 2;
    bRim.position.y = 0.94;
    bodyGroup.add(bRim);

    // Graduation ticks on front of beaker
    var tickMat = new THREE.MeshBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.55 });
    [0.26, 0.48, 0.70].forEach(function (ty, idx) {
      var tick = new THREE.Mesh(new THREE.BoxGeometry(idx === 1 ? 0.16 : 0.10, 0.013, 0.01), tickMat);
      tick.position.set(0, ty, 0.425);
      bodyGroup.add(tick);
    });

    // Clear water inside beaker (origin at bottom y=0.06 so scale.y drains cleanly while pouring)
    var wMat = new THREE.MeshStandardMaterial({
      color: 0x9bd3f8,
      roughness: 0.10,
      metalness: 0.06,
      transparent: true,
      opacity: 0.72
    });
    var wGeo = new THREE.CylinderGeometry(0.365, 0.365, 0.64, 28);
    wGeo.translate(0, 0.32, 0);
    beakerWaterMesh = new THREE.Mesh(wGeo, wMat);
    beakerWaterMesh.position.y = 0.06;
    beakerWaterMesh.renderOrder = 2;
    bodyGroup.add(beakerWaterMesh);

    beakerMeniscusMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.365, 28),
      new THREE.MeshStandardMaterial({ color: 0xc9e8fd, roughness: 0.08, metalness: 0.08, transparent: true, opacity: 0.85 })
    );
    beakerMeniscusMesh.rotation.x = -Math.PI / 2;
    beakerMeniscusMesh.position.y = 0.06 + 0.642;
    beakerMeniscusMesh.renderOrder = 3;
    bodyGroup.add(beakerMeniscusMesh);

    pivot.visible = false;
    return pivot;
  }

  function buildOxideGroup(ceramicPair) {
    var g = new THREE.Group();

    // 1. Left side: Glass gas jar + non-overlapping lid + deflagrating spoon + flame + SO2 gas cloud + water beaker
    var jarRoot = new THREE.Group();
    jarRoot.position.set(JAR_X, 0, 0);
    g.add(jarRoot);

    var coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(1.04, 1.08, 0.06, 36),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72, metalness: 0.04 })
    );
    coaster.position.y = 0.03;
    coaster.receiveShadow = true;
    jarRoot.add(coaster);

    // Clear glass gas jar shell (mouth rim at y = JAR_RIM_Y = 2.28)
    var jarPts = [
      new THREE.Vector2(0.001, 0.06),
      new THREE.Vector2(0.88,  0.06),
      new THREE.Vector2(0.94,  0.14),
      new THREE.Vector2(0.94,  2.16),
      new THREE.Vector2(1.04,  2.23),
      new THREE.Vector2(1.04,  JAR_RIM_Y),
      new THREE.Vector2(0.86,  JAR_RIM_Y),
      new THREE.Vector2(0.84,  2.18),
      new THREE.Vector2(0.84,  0.16),
      new THREE.Vector2(0.001, 0.16)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var jarMesh = new THREE.Mesh(new THREE.LatheGeometry(jarPts, 40), glassMat);
    jarMesh.castShadow = true;
    jarMesh.renderOrder = 4;
    jarRoot.add(jarMesh);

    // Subtle glass rim highlight
    var rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.024, 10, 40),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.25, transparent: true, opacity: 0.55 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = JAR_RIM_Y - 0.01;
    jarRoot.add(rim);

    // Flat glass cover lid — rests cleanly away from the glass jar with zero overlap!
    jarLidMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 1.02, 0.06, 36),
      new THREE.MeshStandardMaterial({
        color: 0xe6f1fc, roughness: 0.12, metalness: 0.12, transparent: true, opacity: 0.62
      })
    );
    jarLidMesh.position.set(LID_REST_X, LID_REST_Y, LID_REST_Z);
    jarLidMesh.castShadow = true;
    jarLidMesh.receiveShadow = true;
    jarRoot.add(jarLidMesh);

    // Water layer inside bottom of jar (fills as water beaker pours)
    jarWaterMat = new THREE.MeshStandardMaterial({
      color: 0xbce3fb,
      roughness: 0.12,
      metalness: 0.06,
      transparent: true,
      opacity: 0.74
    });
    var jarWaterGeo = new THREE.CylinderGeometry(0.81, 0.81, 0.72, 36);
    jarWaterGeo.translate(0, 0.36, 0);
    jarWaterMesh = new THREE.Mesh(jarWaterGeo, jarWaterMat);
    jarWaterMesh.position.y = 0.16;
    jarWaterMesh.scale.y = 0.001;
    jarWaterMesh.visible = false;
    jarWaterMesh.renderOrder = 2;
    jarRoot.add(jarWaterMesh);

    // Water beaker + curved pouring water stream + surface splash ring (clears jar rim completely)
    waterBeakerPivot = buildWaterBeaker();
    waterBeakerPivot.position.set(0.26, 3.28, 0);
    jarRoot.add(waterBeakerPivot);

    var streamPts = [
      new THREE.Vector3(0.24, 3.26, 0),
      new THREE.Vector3(0.08, 2.86, 0),
      new THREE.Vector3(0.02, 1.75, 0),
      new THREE.Vector3(0.00, 0.22, 0)
    ];
    pourStreamMesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(streamPts), 24, 0.044, 12, false),
      new THREE.MeshStandardMaterial({
        color: 0xaadbfa,
        roughness: 0.08,
        metalness: 0.08,
        transparent: true,
        opacity: 0.78,
        depthWrite: false
      })
    );
    pourStreamMesh.visible = false;
    pourStreamMesh.renderOrder = 3;
    jarRoot.add(pourStreamMesh);

    pourSplashMat = new THREE.MeshBasicMaterial({
      color: 0xe6f4ff, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
    });
    pourSplashMesh = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.18, 28), pourSplashMat);
    pourSplashMesh.rotation.x = -Math.PI / 2;
    pourSplashMesh.position.set(0, 0.20, 0);
    pourSplashMesh.visible = false;
    pourSplashMesh.renderOrder = 3;
    jarRoot.add(pourSplashMesh);

    // Tiny translucent bubbles rising when the dropper squeezes inside the jar before pumping
    pumpBubbles = [];
    var bubGeo = new THREE.SphereGeometry(0.032, 10, 10);
    var bubMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.8 });
    for (var b = 0; b < 4; b++) {
      var bm = new THREE.Mesh(bubGeo, bubMat);
      bm.visible = false;
      bm.renderOrder = 3;
      jarRoot.add(bm);
      pumpBubbles.push(bm);
    }

    // Hazy SO2 gas volume + swirling puffs inside jar
    gasCloudMat = new THREE.MeshStandardMaterial({
      color: 0xdbe9f6,
      roughness: 0.92,
      metalness: 0.0,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    gasCloudMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.79, 0.79, 1.90, 28), gasCloudMat);
    gasCloudMesh.position.y = 1.15;
    gasCloudMesh.renderOrder = 3;
    jarRoot.add(gasCloudMesh);

    gasPuffs = [];
    var puffGeo = new THREE.SphereGeometry(0.30, 16, 14);
    for (var p = 0; p < 7; p++) {
      var pm = new THREE.Mesh(puffGeo, gasCloudMat);
      var pa = (p / 7) * Math.PI * 2;
      pm.position.set(Math.cos(pa) * 0.32, 0.72 + (p % 3) * 0.48, Math.sin(pa) * 0.32);
      pm.userData.ang = pa;
      pm.userData.baseY = pm.position.y;
      pm.renderOrder = 3;
      jarRoot.add(pm);
      gasPuffs.push(pm);
    }

    // 3D Deflagrating Spoon (flange cover disc + long metallic rod + cup + yellow sulfur powder)
    spoonGroup = new THREE.Group();
    spoonGroup.position.set(0, 1.25, 0); // poised above jar rim initially
    jarRoot.add(spoonGroup);

    var steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.72 });
    var handleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });

    // Flange cover plate rests flush on jar mouth when spoonGroup.position.y = 0
    var flange = new THREE.Mesh(new THREE.CylinderGeometry(1.00, 1.00, 0.05, 32), steelMat);
    flange.position.y = JAR_RIM_Y + 0.025;
    flange.castShadow = true;
    spoonGroup.add(flange);

    var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.12, 14), steelMat);
    rod.position.y = 1.72;
    rod.castShadow = true;
    spoonGroup.add(rod);

    var topGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.34, 16), handleMat);
    topGrip.position.y = 2.86;
    spoonGroup.add(topGrip);

    // Small metal spoon cup at y = 0.66
    var cupPts = [
      new THREE.Vector2(0.001, 0.56),
      new THREE.Vector2(0.18,  0.58),
      new THREE.Vector2(0.24,  0.70),
      new THREE.Vector2(0.21,  0.72),
      new THREE.Vector2(0.15,  0.62),
      new THREE.Vector2(0.001, 0.61)
    ];
    var cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 24), steelMat);
    cup.castShadow = true;
    spoonGroup.add(cup);

    // Bright yellow sulfur powder mound in spoon cup
    sulfurMoundMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
      new THREE.MeshStandardMaterial({ color: 0xf0d622, roughness: 0.88, metalness: 0.03 })
    );
    sulfurMoundMesh.position.y = 0.64;
    sulfurMoundMesh.scale.set(1.0, 0.72, 1.0);
    spoonGroup.add(sulfurMoundMesh);

    // Calm pale-blue 3D sulfur flame on top of sulfur powder
    flameGroup = new THREE.Group();
    flameGroup.position.y = 0.74;
    flameGroup.visible = false;
    spoonGroup.add(flameGroup);

    flameOuterMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8, transparent: true, opacity: 0.78, depthWrite: false
    });
    var outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.54, 20), flameOuterMat);
    outerFlame.position.y = 0.27;
    flameGroup.add(outerFlame);

    flameInnerMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe, transparent: true, opacity: 0.94, depthWrite: false
    });
    var innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 16), flameInnerMat);
    innerFlame.position.y = 0.16;
    flameGroup.add(innerFlame);

    flameLight = new THREE.PointLight(0x38bdf8, 0, 4.5);
    flameLight.position.y = 0.30;
    flameGroup.add(flameLight);

    // 2. Right side: Porcelain plate + Blue & Red litmus strips + steady 3D eye dropper
    var plate = makePorcelainPlate(ceramicPair, 3.15, 2.15);
    plate.position.set(PLATE_X, 0, 0);
    g.add(plate);

    blueStripCanvas = document.createElement('canvas'); blueStripCanvas.width = 512; blueStripCanvas.height = 192;
    blueStripTex = new THREE.CanvasTexture(blueStripCanvas); setSRGB(blueStripTex); blueStripTex.anisotropy = 4;

    redStripCanvas = document.createElement('canvas'); redStripCanvas.width = 512; redStripCanvas.height = 192;
    redStripTex = new THREE.CanvasTexture(redStripCanvas); setSRGB(redStripTex); redStripTex.anisotropy = 4;

    var stripGeo = new THREE.BoxGeometry(1.32, 0.028, 0.60);
    var blueStrip = new THREE.Mesh(stripGeo, new THREE.MeshStandardMaterial({ map: blueStripTex, roughness: 0.86, metalness: 0.02 }));
    blueStrip.position.set(LITMUS_BLUE_X, 0.136, 0);
    blueStrip.castShadow = true; blueStrip.receiveShadow = true;
    g.add(blueStrip);

    var redStrip = new THREE.Mesh(stripGeo, new THREE.MeshStandardMaterial({ map: redStripTex, roughness: 0.86, metalness: 0.02 }));
    redStrip.position.set(LITMUS_RED_X, 0.136, 0);
    redStrip.castShadow = true; redStrip.receiveShadow = true;
    g.add(redStrip);

    dropperGroup = buildEyeDropper();
    g.add(dropperGroup);
    setDropperFill(0);

    refreshLitmusStrips();
    return g;
  }

  /* ───────────────────────── Actions: Tab 1 (Hammer & Circuit) + Tab 2 (Burn & Litmus) ───────────────────────── */
  function ensureLogEntry(key) {
    if (!phy.log[key]) {
      phy.log[key] = {
        name: SAMPLES[key].name,
        hammer: '—',
        circuit: '—',
        conducts: SAMPLES[key].conducts
      };
    }
    return phy.log[key];
  }

  function runHammerTest() {
    if (activeTab !== 'physical' || phyAnim.mode !== 'idle') return;
    // Restore intact sample briefly if already crumbled so student can see the strike cleanly again
    phy.crumbled = false;
    phy.bulbOn = false;
    phyAnim.probeT = 0;
    sampleIntactGroup.visible = true;
    sampleCrumbGroup.visible = false;

    phyAnim.mode = 'hammer';
    phyAnim.t = 0;
    phyAnim.hitDone = false;
  }

  function runCircuitTest() {
    if (activeTab !== 'physical' || phyAnim.mode !== 'idle') return;
    // Place clean sample piece so probes make clean visible contact
    phy.crumbled = false;
    sampleIntactGroup.visible = true;
    sampleCrumbGroup.visible = false;

    phyAnim.mode = 'circuit';
    phyAnim.t = 0;
    phyAnim.hitDone = false;
  }

  function resetPhysical() {
    phy.crumbled = false;
    phy.bulbOn = false;
    phy.lastTest = null;
    phy.testedHammer = {};
    phy.testedCircuit = {};
    phy.log = {};
    phyAnim.mode = 'idle';
    phyAnim.t = 0;
    phyAnim.probeT = 0;
    phyAnim.shockT = -1;
    if (shockRingMesh) shockRingMesh.visible = false;
    if (hammerPivot) hammerPivot.rotation.z = HAMMER_POISED_ANG;
    rebuildSampleMeshes();
    updatePhysicalUI();
  }

  function spawnDroplet(x, startY, targetY, hexCol, onHit) {
    if (!sharedDropGeo) sharedDropGeo = new THREE.SphereGeometry(0.050, 14, 14);
    var mat = new THREE.MeshStandardMaterial({
      color: hexCol, roughness: 0.12, metalness: 0.04, transparent: true, opacity: 0.88
    });
    var m = new THREE.Mesh(sharedDropGeo, mat);
    m.scale.set(0.85, 1.35, 0.85);
    m.position.set(x, startY, 0);
    m.castShadow = true;
    scene.add(m);
    activeDrops.push({ mesh: m, mat: mat, x: x, y: startY, vy: -1.1, targetY: targetY, onHit: onHit });
  }

  function clearActiveDrops() {
    activeDrops.forEach(function (d) {
      scene.remove(d.mesh);
      d.mat.dispose();
    });
    activeDrops = [];
  }

  function hidePourAndBubbles() {
    if (waterBeakerPivot) {
      waterBeakerPivot.visible = false;
      waterBeakerPivot.rotation.z = 0;
    }
    if (pourStreamMesh) pourStreamMesh.visible = false;
    if (pourSplashMesh) pourSplashMesh.visible = false;
    pumpBubbles.forEach(function (bm) { bm.visible = false; });
  }

  function startBurnSulfur() {
    if (activeTab !== 'oxide') return;
    if (oxAnim.phase !== 'idle') return;
    clearActiveDrops();
    hidePourAndBubbles();
    ox.stage = 'burning';
    ox.gasDensity = 0;
    ox.waterLevel = 0;
    ox.mixBlue = 0;
    ox.mixRed = 0;
    refreshLitmusStrips();
    oxAnim.dropperX = PLATE_X;
    oxAnim.dropperY = DROPPER_REST_Y;
    oxAnim.squeeze = 0;
    setDropperFill(0);
    if (spoonGroup) {
      spoonGroup.visible = true;
      spoonGroup.position.set(0, 1.25, 0);
    }
    if (jarLidMesh) jarLidMesh.position.set(LID_REST_X, LID_REST_Y, LID_REST_Z);
    if (sulfurMoundMesh) sulfurMoundMesh.scale.set(1.0, 0.72, 1.0);
    if (jarWaterMesh) { jarWaterMesh.visible = false; jarWaterMesh.scale.y = 0.001; }
    oxAnim.phase = 'burn';
    oxAnim.t = 0;
    updateOxideUI();
  }

  function startDissolveAndTest() {
    if (activeTab !== 'oxide') return;
    if (oxAnim.phase !== 'idle') return;
    if (ox.stage === 'ready') {
      LAB.$('ox-explain').innerHTML = 'First press <b>Burn sulfur in jar</b> so yellow sulfur reacts with oxygen to form <b>sulfur dioxide (SO₂)</b> gas inside the jar!';
      if (chipEl) chipEl.textContent = 'Burn sulfur in the gas jar first!';
      return;
    }
    clearActiveDrops();
    hidePourAndBubbles();
    ox.gasDensity = 1;
    ox.waterLevel = 0;
    ox.mixBlue = 0;
    ox.mixRed = 0;
    refreshLitmusStrips();
    if (spoonGroup) spoonGroup.visible = false;
    if (jarLidMesh) jarLidMesh.position.set(0, LID_SEAL_Y, 0);
    if (jarWaterMesh) { jarWaterMesh.visible = false; jarWaterMesh.scale.y = 0.001; }
    if (beakerWaterMesh) beakerWaterMesh.scale.y = 1;
    if (beakerMeniscusMesh) beakerMeniscusMesh.position.y = 0.06 + 0.642;
    oxAnim.dropperX = PLATE_X;
    oxAnim.dropperY = DROPPER_REST_Y;
    oxAnim.squeeze = 0;
    setDropperFill(0);
    ox.stage = 'dissolving';
    oxAnim.phase = 'openLid';
    oxAnim.t = 0;
    oxAnim.dropsFired = 0;
    updateOxideUI();
  }

  function resetOxide() {
    clearActiveDrops();
    hidePourAndBubbles();
    ox.stage = 'ready';
    ox.gasDensity = 0;
    ox.waterLevel = 0;
    ox.mixBlue = 0;
    ox.mixRed = 0;
    oxAnim.phase = 'idle';
    oxAnim.t = 0;
    oxAnim.dropperX = PLATE_X;
    oxAnim.dropperY = DROPPER_REST_Y;
    oxAnim.squeeze = 0;
    setDropperFill(0);
    if (spoonGroup) {
      spoonGroup.visible = true;
      spoonGroup.position.set(0, 1.25, 0);
    }
    if (jarLidMesh) jarLidMesh.position.set(LID_REST_X, LID_REST_Y, LID_REST_Z);
    if (sulfurMoundMesh) sulfurMoundMesh.scale.set(1.0, 0.72, 1.0);
    if (flameGroup) flameGroup.visible = false;
    if (flameLight) flameLight.intensity = 0;
    if (gasCloudMat) gasCloudMat.opacity = 0;
    if (jarWaterMesh) { jarWaterMesh.visible = false; jarWaterMesh.scale.y = 0.001; }
    refreshLitmusStrips();
    updateOxideUI();
  }

  /* ───────────────────────── Right-Panel UI Sync ───────────────────────── */
  function updatePhysicalUI() {
    var smp = SAMPLES[phy.sample];
    var hDone = !!phy.testedHammer[phy.sample];
    var cDone = !!phy.testedCircuit[phy.sample];

    LAB.$('phy-cur-sample').textContent = smp.name;
    var appEl = LAB.$('phy-appear');
    appEl.textContent = smp.appear;
    appEl.className = phy.sample === 'iodine' ? 'pos' : '';

    var malEl = LAB.$('phy-malleable');
    malEl.textContent = hDone ? 'Brittle (crumbles!)' : 'Not hammered yet';
    malEl.className = hDone ? 'pos' : '';

    var conEl = LAB.$('phy-conduct');
    if (!cDone) {
      conEl.textContent = 'Not tested yet';
      conEl.className = '';
    } else if (smp.conducts) {
      conEl.textContent = 'Good conductor (Exception!)';
      conEl.className = 'neg';
    } else {
      conEl.textContent = 'Poor conductor (Insulator)';
      conEl.className = '';
    }

    var resEl = LAB.$('phy-result');
    if (phy.lastTest === 'circuit') {
      resEl.textContent = smp.conducts ? 'Bulb ON — Graphite conducts!' : 'Bulb OFF — Insulator';
      resEl.className = smp.conducts ? 'neg' : '';
      LAB.$('phy-explain').innerHTML = smp.noteCircuit;
    } else if (phy.lastTest === 'hammer') {
      resEl.textContent = 'Brittle — crumbles on impact';
      resEl.className = 'pos';
      LAB.$('phy-explain').innerHTML = smp.noteHammer;
    } else {
      resEl.textContent = 'Run Hammer or Circuit test';
      resEl.className = '';
      LAB.$('phy-explain').innerHTML = smp.noteIdle;
    }

    // Recorded log table
    var keys = Object.keys(phy.log);
    if (!keys.length) {
      LAB.$('phy-table').innerHTML = '<span class="sub">No non-metal tests recorded yet.</span>';
    } else {
      var rows = keys.map(function (k) {
        var r = phy.log[k];
        return '<tr><td>' + r.name + '</td><td>' + r.hammer + '</td><td><b>' + r.circuit + '</b></td></tr>';
      }).join('');
      LAB.$('phy-table').innerHTML = '<table><thead><tr><th>Non-metal</th><th>Hammer</th><th>Circuit</th></tr></thead><tbody>' + rows + '</tbody></table>';
    }

    var testedGraphite = !!phy.testedCircuit.graphite;
    var anyHammer = Object.keys(phy.testedHammer).length > 0;
    var anyCircuit = Object.keys(phy.testedCircuit).length > 0;
    LAB.steps('phy-steps', (testedGraphite && anyHammer) ? 3 : (anyHammer || anyCircuit ? 2 : 1));

    if (activeTab === 'physical' && chipEl) {
      chipEl.textContent = 'Click 3D hammer or bulb circuit · Testing ' + smp.name;
    }
  }

  function updateOxideUI() {
    var gasEl = LAB.$('ox-gas');
    var solEl = LAB.$('ox-sol');
    var bEl   = LAB.$('ox-blue');
    var rEl   = LAB.$('ox-red');
    var resEl = LAB.$('ox-result');
    var eqEl  = LAB.$('ox-eq');
    var expEl = LAB.$('ox-explain');
    var burnBtn = LAB.$('ox-burn');
    var testBtn = LAB.$('ox-test');

    if (ox.stage === 'ready') {
      gasEl.textContent = 'Air + sulfur in spoon'; gasEl.className = '';
      solEl.textContent = 'Not dissolved yet'; solEl.className = '';
      bEl.textContent = 'Unchanged (Blue)'; bEl.className = '';
      rEl.textContent = 'Unchanged (Red)'; rEl.className = '';
      resEl.textContent = 'Burn sulfur first'; resEl.className = '';
      eqEl.innerHTML = '<span class="sub">Burn sulfur to form sulfur dioxide gas (SO₂).</span>';
      expEl.innerHTML = 'Yellow <b>sulfur</b> is a non-metal. Press <b>Burn sulfur in jar</b> to ignite it in the deflagrating spoon and trap the oxide gas inside the glass jar.';
      burnBtn.disabled = false;
      testBtn.disabled = true;
      LAB.steps('ox-steps', 0);
      if (activeTab === 'oxide' && chipEl) chipEl.textContent = 'Step 1: Press Burn sulfur in jar';
    } else if (ox.stage === 'burning') {
      gasEl.textContent = 'Forming SO₂ gas...'; gasEl.className = 'neg';
      solEl.textContent = 'Waiting for burn to finish'; solEl.className = '';
      resEl.textContent = 'Sulfur burning with blue flame'; resEl.className = 'neg';
      eqEl.innerHTML = '<b>Step 1:</b> S + O₂ → <b>SO₂</b> (Sulfur dioxide gas)';
      expEl.innerHTML = 'Sulfur burns with a calm <b>pale-blue flame</b>, combining with oxygen in the jar to produce hazy <b>sulfur dioxide (SO₂)</b> gas.';
      burnBtn.disabled = true;
      testBtn.disabled = true;
      LAB.steps('ox-steps', 1);
      if (activeTab === 'oxide' && chipEl) chipEl.textContent = 'Burning sulfur -> collecting SO₂ gas...';
    } else if (ox.stage === 'gas') {
      gasEl.textContent = 'Sulfur dioxide (SO₂) trapped'; gasEl.className = 'neg';
      solEl.textContent = 'Ready to add water'; solEl.className = '';
      resEl.textContent = 'Now dissolve in water & test litmus'; resEl.className = '';
      eqEl.innerHTML = '<b>Step 1:</b> S + O₂ → <b>SO₂</b> (Sulfur dioxide gas)';
      expEl.innerHTML = 'The glass lid traps hazy <b>SO₂ gas</b> in the jar! Now click the <b>3D eye dropper</b> or press <b>Dissolve &amp; test litmus</b> to dissolve SO₂ in water and test it on litmus paper.';
      burnBtn.disabled = false;
      testBtn.disabled = false;
      LAB.steps('ox-steps', 2);
      if (activeTab === 'oxide' && chipEl) chipEl.textContent = 'Step 2: Click 3D eye dropper to dissolve & test litmus';
    } else if (ox.stage === 'dissolving' || ox.stage === 'dropping') {
      gasEl.textContent = 'SO₂ dissolving in water'; gasEl.className = 'neg';
      solEl.textContent = 'Sulfurous acid (H₂SO₃)'; solEl.className = 'pos';
      resEl.textContent = ox.stage === 'dissolving' ? 'Pouring water to dissolve SO₂...' : 'Pumping & testing on litmus...';
      resEl.className = 'pos';
      eqEl.innerHTML = 'S + O₂ → SO₂<br>SO₂ + H₂O → <b>H₂SO₃</b> (Sulfurous acid)';
      expEl.innerHTML = 'Water from the beaker dissolves sulfur dioxide gas to form <b>sulfurous acid (H₂SO₃)</b>. The 3D eye dropper pumps the solution from the gas jar and drips it onto both litmus strips!';
      burnBtn.disabled = true;
      testBtn.disabled = true;
      LAB.steps('ox-steps', 2);
      if (activeTab === 'oxide' && chipEl) {
        chipEl.textContent = ox.stage === 'dissolving'
          ? 'Pouring water into SO₂ gas jar...'
          : 'Pumping sulfurous acid from gas jar...';
      }
    } else {
      gasEl.textContent = 'Dissolved in water'; gasEl.className = '';
      solEl.textContent = 'Sulfurous acid (H₂SO₃)'; solEl.className = 'pos';
      bEl.textContent = 'Turned Red!'; bEl.className = 'pos';
      rEl.textContent = 'Stays Red'; rEl.className = '';
      resEl.textContent = 'Acidic (Non-metal oxide)'; resEl.className = 'pos';
      eqEl.innerHTML = 'S + O₂ → SO₂<br>SO₂ + H₂O → <b>H₂SO₃</b> (Sulfurous acid)<br><b>Blue litmus → Red (Acidic!)</b>';
      expEl.innerHTML = '<b>Blue litmus turns Red</b> while red litmus stays red! This proves that <b>oxides of non-metals are acidic in nature</b> (in contrast to basic metal oxides).';
      burnBtn.disabled = false;
      testBtn.disabled = false;
      LAB.steps('ox-steps', 3);
      if (activeTab === 'oxide' && chipEl) chipEl.textContent = 'Result: Blue litmus turned Red — Non-metal oxide is Acidic!';
    }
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
      cam.radius * sp * Math.sin(cam.theta),
      cam.ty + cam.radius * Math.cos(cam.phi),
      cam.radius * sp * Math.cos(cam.theta)
    );
    camera.lookAt(targetVec);
  }

  function resetCamera() {
    cam.tTheta = DEFAULT_CAM.theta;
    cam.tPhi = DEFAULT_CAM.phi;
    cam.tRadius = DEFAULT_CAM.radius;
    cam.tTy = DEFAULT_CAM.ty;
  }

  function pickInteractive(clientX, clientY) {
    if (!canvas3d || !camera) return null;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    var targets = activeTab === 'physical' ? [hammerPivot, circuitGroup] : [dropperGroup];
    var hits = raycaster.intersectObjects(targets, true);
    for (var i = 0; i < hits.length; i++) {
      var o = hits[i].object;
      if (o && o.userData && o.userData.clickType) return o.userData.clickType;
    }
    return null;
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

  function init3DOnce() {
    if (initialized3D) return;
    initialized3D = true;

    canvas3d = LAB.$('c-lab3d');
    chipEl   = LAB.$('lab3d-chip');
    toolsEl  = LAB.$('lab3d-tools');

    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeaf0f7);
    scene.fog = new THREE.Fog(0xeaf0f7, 16, 30);

    camera = new THREE.PerspectiveCamera(38, 1.35, 0.1, 60);

    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 0.94));
    var keyLight = new THREE.DirectionalLight(0xfffaf2, 1.08);
    keyLight.position.set(4.5, 9.2, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
    fillLight.position.set(-5.5, 5.0, 4.0);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xffffff, 0.30);
    rimLight.position.set(0, 6.0, -5.0);
    scene.add(rimLight);

    var woodPair        = loadTexturePair('textures/wood-albedo.jpg',         makeFallbackWood,        1, 1);
    var ceramicPair     = loadTexturePair('textures/ceramic-albedo.jpg',      makeFallbackCeramic,     1, 1);
    var wallPair        = loadTexturePair('textures/wall-albedo.jpg',         makeFallbackWall,        4, 2);
    var hammerWoodPair  = loadTexturePair('textures/hammer-wood-albedo.jpg',  makeFallbackHammerWood,  1, 2);
    var hammerSteelPair = loadTexturePair('textures/hammer-steel-albedo.jpg', makeFallbackHammerSteel, 1, 1);

    var pImg = new Image();
    pImg.crossOrigin = 'anonymous';
    pImg.onload = function () {
      paperImg = pImg;
      refreshLitmusStrips();
    };
    pImg.src = 'textures/paper-albedo.jpg';

    scene.add(buildStudioBackdrop(wallPair));
    scene.add(buildWoodenTable(woodPair));

    physicalGroup = buildPhysicalGroup(ceramicPair, hammerWoodPair, hammerSteelPair);
    oxideGroup    = buildOxideGroup(ceramicPair);
    scene.add(physicalGroup);
    scene.add(oxideGroup);

    // Pointer interactions
    canvas3d.addEventListener('pointerdown', function (ev) {
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      try { canvas3d.setPointerCapture(ev.pointerId); } catch (e) {}
      var ids = Object.keys(activePointers);
      if (ids.length === 2) {
        pointerMode = 'pinch';
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        pinchDist0 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        return;
      }
      downPos.x = lastPtr.x = ev.clientX;
      downPos.y = lastPtr.y = ev.clientY;
      downTarget = pickInteractive(ev.clientX, ev.clientY);
      pointerMode = downTarget ? 'clickCandidate' : 'orbit';
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (activePointers[ev.pointerId]) activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(activePointers);
      if (pointerMode === 'pinch' && ids.length === 2) {
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        var d = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (pinchDist0 > 0) {
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 5.2, 14.0);
          pinchDist0 = d;
        }
        return;
      }
      if (pointerMode === 'clickCandidate') {
        if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) >= 8) {
          pointerMode = 'orbit';
        }
      }
      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX; lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.18, 1.18);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0068,  0.38, 1.38);
      } else if (!pointerMode) {
        hoveredTarget = pickInteractive(ev.clientX, ev.clientY);
        canvas3d.style.cursor = hoveredTarget ? 'pointer' : 'grab';
      }
    });

    function endPtr(ev) {
      var wasClick = pointerMode === 'clickCandidate' &&
        Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) < 8;
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;
      if (wasClick) {
        if (downTarget === 'hammer') runHammerTest();
        else if (downTarget === 'circuit') runCircuitTest();
        else if (downTarget === 'dropper') startDissolveAndTest();
      }
    }
    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoveredTarget = null; canvas3d.style.cursor = 'grab'; }
    });

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 5.2, 14.0);
    }, { passive: false });

    LAB.$('btn-reset-view').addEventListener('click', resetCamera);

    if (window.ResizeObserver) new ResizeObserver(resize3D).observe(canvas3d);
    else window.addEventListener('resize', resize3D);
    resize3D();
    updateCamera(1);
  }

  /* ───────────────────────── Per-Frame Animation Loop ───────────────────────── */
  function step3D(dt) {
    if (!initialized3D || !renderer) return;
    clockTime += dt;

    if (activeTab === 'physical') {
      // Hammer strike animation
      if (phyAnim.mode === 'hammer') {
        phyAnim.t += dt;
        var t = phyAnim.t;
        if (t < 0.22) {
          // Wind up slightly
          var u1 = easeInOutCubic(t / 0.22);
          hammerPivot.rotation.z = HAMMER_POISED_ANG - 0.26 * u1;
        } else if (t < 0.36) {
          // Fast downward swing onto sample
          var u2 = (t - 0.22) / 0.14;
          hammerPivot.rotation.z = (HAMMER_POISED_ANG - 0.26) + (HAMMER_STRIKE_ANG - (HAMMER_POISED_ANG - 0.26)) * (u2 * u2);
        } else {
          if (!phyAnim.hitDone) {
            phyAnim.hitDone = true;
            phy.crumbled = true;
            phy.lastTest = 'hammer';
            phy.testedHammer[phy.sample] = true;
            ensureLogEntry(phy.sample).hammer = 'Brittle';
            sampleIntactGroup.visible = false;
            sampleCrumbGroup.visible = true;
            phyAnim.shockT = 0;
            shockRingMesh.visible = true;
            updatePhysicalUI();
          }
          // Crumbs scatter smoothly from center on impact
          var scU = Math.min(1, (t - 0.36) / 0.26);
          var easeOut = 1 - Math.pow(1 - scU, 3);
          crumbMeshes.forEach(function (f) {
            f.position.x = f.userData.targetX * (0.25 + 0.75 * easeOut);
            f.position.z = f.userData.targetZ * (0.25 + 0.75 * easeOut);
            f.position.y = f.userData.targetY + Math.sin(scU * Math.PI) * 0.18;
          });
          // Rebound hammer cleanly back to poised angle
          var u3 = easeInOutCubic((t - 0.36) / 0.44);
          hammerPivot.rotation.z = HAMMER_STRIKE_ANG + (HAMMER_POISED_ANG - HAMMER_STRIKE_ANG) * u3;
          if (t >= 0.82) {
            hammerPivot.rotation.z = HAMMER_POISED_ANG;
            phyAnim.mode = 'idle';
          }
        }
      }

      // Circuit probe clamping & bulb illumination animation
      if (phyAnim.mode === 'circuit') {
        phyAnim.t += dt;
        var ct = phyAnim.t;
        phyAnim.probeT = Math.min(1, ct / 0.36);
        if (!phyAnim.hitDone && ct >= 0.36) {
          phyAnim.hitDone = true;
          var smp = SAMPLES[phy.sample];
          phy.bulbOn = smp.conducts;
          phy.lastTest = 'circuit';
          phy.testedCircuit[phy.sample] = true;
          ensureLogEntry(phy.sample).circuit = smp.conducts ? 'Conducts ✓' : 'Insulator';
          updatePhysicalUI();
        }
        if (ct >= 1.85) {
          phyAnim.mode = 'idle';
        }
      } else {
        var tgtProbe = phy.lastTest === 'circuit' ? 1 : 0;
        phyAnim.probeT += (tgtProbe - phyAnim.probeT) * Math.min(1, dt * 8);
      }

      // Update probe arms & flexible insulated lead wires reaching across from circuit station toward sample
      var reach = easeInOutCubic(phyAnim.probeT);
      if (probeArmL && probeArmR) {
        // Circuit is at x=1.85, probe pivots at local x=-0.88 (world x=0.97); sample is at x=-1.25 (delta = -2.22)
        probeArmL.position.x = -0.88 - reach * 1.32;
        probeArmL.position.z = -0.45 + reach * 0.32;
        probeArmR.position.x = -0.88 - reach * 1.32;
        probeArmR.position.z =  0.45 - reach * 0.32;
        updateLeadWires(reach);
      }

      // Bulb glow interpolation
      var wantGlow = phy.bulbOn ? 1 : 0;
      var curGlow = bulbGlowMat.opacity / 0.38;
      var nextGlow = curGlow + (wantGlow - curGlow) * Math.min(1, dt * 10);
      bulbGlowMat.opacity = nextGlow * 0.38;
      bulbGlassMat.emissiveIntensity = nextGlow * 0.95;
      bulbFilMat.emissiveIntensity = nextGlow * 2.6;
      bulbLight.intensity = nextGlow * 2.2;
      var wirePulse = nextGlow * (0.45 + 0.25 * Math.sin(clockTime * 8));
      wirePulseMat.emissiveIntensity = wirePulse;
      if (leadMatL) leadMatL.emissiveIntensity = wirePulse;
      if (leadMatR) leadMatR.emissiveIntensity = wirePulse * 0.45;

      // Impact shockwave ring
      if (phyAnim.shockT >= 0) {
        phyAnim.shockT += dt * 2.4;
        if (phyAnim.shockT >= 1) {
          phyAnim.shockT = -1;
          shockRingMesh.visible = false;
        } else {
          var s = 0.7 + phyAnim.shockT * 4.5;
          shockRingMesh.scale.set(s, s, 1);
          shockRingMat.opacity = (1 - phyAnim.shockT) * 0.65;
        }
      }

      // Hover glow on hammer
      var tgtH = hoveredTarget === 'hammer' && phyAnim.mode === 'idle' ? 0.62 : 0.0;
      hammerGlowMat.opacity += (tgtH - hammerGlowMat.opacity) * Math.min(1, dt * 12);
    } else {
      // Tab 2: Sulfur Burning -> Lid Seals SO2 -> Beaker Pours Water -> Dropper Pumps From Jar -> Litmus Test
      if (oxAnim.phase === 'burn') {
        oxAnim.t += dt;
        var bt = oxAnim.t;
        if (bt < 0.55) {
          // Lower deflagrating spoon smoothly into glass jar
          var u = easeInOutCubic(bt / 0.55);
          spoonGroup.position.set(0, 1.25 * (1 - u), 0);
        } else if (bt < 2.55) {
          // Calm pale-blue flame burns sulfur & fills jar with hazy SO2 gas
          spoonGroup.position.set(0, 0, 0);
          var bu = (bt - 0.55) / 2.0;
          flameGroup.visible = true;
          var flicker = 1 + 0.08 * Math.sin(clockTime * 16) + 0.05 * Math.cos(clockTime * 23);
          flameGroup.scale.set(0.95 + 0.08 * Math.sin(clockTime * 11), flicker * (1 - bu * 0.25), 0.95);
          flameLight.intensity = 1.8 * (1 - bu * 0.2);
          sulfurMoundMesh.scale.set(1 - bu * 0.22, (1 - bu * 0.35) * 0.72, 1 - bu * 0.22);
          ox.gasDensity = Math.min(1, bu * 1.15);
        } else if (bt < 3.45) {
          // Flame out, withdraw spoon smoothly out of jar, then lift-and-slide glass lid cleanly onto jar mouth
          flameGroup.visible = false;
          flameLight.intensity = 0;
          var wu = (bt - 2.55) / 0.90;
          var spU = easeInOutCubic(Math.min(1, wu / 0.60));
          spoonGroup.position.set(-0.85 * spU, 2.55 * spU, 0);
          if (spU > 0.82) spoonGroup.visible = false;
          // 3-segment collision-free lid motion: lift up -> slide horizontally above rim -> lower flush
          var liftY = JAR_RIM_Y + 0.30;
          if (wu < 0.32) {
            var lu = easeInOutCubic(wu / 0.32);
            jarLidMesh.position.set(LID_REST_X, LID_REST_Y + (liftY - LID_REST_Y) * lu, LID_REST_Z);
          } else if (wu < 0.78) {
            var su = easeInOutCubic((wu - 0.32) / 0.46);
            jarLidMesh.position.set(LID_REST_X * (1 - su), liftY, LID_REST_Z * (1 - su));
          } else {
            var du2 = easeInOutCubic((wu - 0.78) / 0.22);
            jarLidMesh.position.set(0, liftY + (LID_SEAL_Y - liftY) * du2, 0);
          }
        } else {
          spoonGroup.visible = false;
          jarLidMesh.position.set(0, LID_SEAL_Y, 0);
          ox.stage = 'gas';
          oxAnim.phase = 'idle';
          oxAnim.t = 0;
          updateOxideUI();
        }
      } else if (oxAnim.phase === 'openLid') {
        oxAnim.t += dt;
        var oRaw = Math.min(1, oxAnim.t / 0.68);
        var liftY2 = JAR_RIM_Y + 0.30;
        // Collision-free reverse lid motion: lift above rim -> slide to clear resting spot -> lower onto bench
        if (oRaw < 0.22) {
          var lu2 = easeInOutCubic(oRaw / 0.22);
          jarLidMesh.position.set(0, LID_SEAL_Y + (liftY2 - LID_SEAL_Y) * lu2, 0);
        } else if (oRaw < 0.68) {
          var su2 = easeInOutCubic((oRaw - 0.22) / 0.46);
          jarLidMesh.position.set(LID_REST_X * su2, liftY2, LID_REST_Z * su2);
        } else {
          var du3 = easeInOutCubic((oRaw - 0.68) / 0.32);
          jarLidMesh.position.set(LID_REST_X, liftY2 + (LID_REST_Y - liftY2) * du3, LID_REST_Z);
        }
        // Bring water beaker smoothly in from right-above into pouring position cleanly above jar rim
        var bkU = easeInOutCubic(oRaw);
        waterBeakerPivot.visible = true;
        waterBeakerPivot.rotation.z = 0;
        waterBeakerPivot.position.set(0.26 + 1.15 * (1 - bkU), 3.28 + 0.45 * (1 - bkU), 0);
        if (chipEl) chipEl.textContent = 'Opening jar & bringing beaker of water...';
        if (oxAnim.t >= 0.70) {
          jarLidMesh.position.set(LID_REST_X, LID_REST_Y, LID_REST_Z);
          waterBeakerPivot.position.set(0.26, 3.28, 0);
          oxAnim.phase = 'pourWater';
          oxAnim.t = 0;
        }
      } else if (oxAnim.phase === 'pourWater') {
        oxAnim.t += dt;
        var pt = oxAnim.t;
        if (pt < 0.30) {
          // Tilt beaker to start pouring
          var tu = easeInOutCubic(pt / 0.30);
          waterBeakerPivot.rotation.z = 0.80 * tu;
          pourStreamMesh.visible = false;
          pourSplashMesh.visible = false;
        } else if (pt < 1.30) {
          // Active pour: stream flows into jar, water rises & dissolves SO2 gas
          var pu = (pt - 0.30) / 1.00;
          waterBeakerPivot.rotation.z = 0.80 + 0.12 * pu;
          pourStreamMesh.visible = true;
          var streamPulse = 0.92 + 0.12 * Math.sin(clockTime * 28);
          pourStreamMesh.scale.set(streamPulse, 1, streamPulse);

          // Drain water inside beaker
          var remain = Math.max(0.18, 1 - pu * 0.72);
          beakerWaterMesh.scale.y = remain;
          beakerMeniscusMesh.position.y = 0.06 + 0.64 * remain + 0.002;

          // Fill water inside gas jar & dissolve SO2 cloud
          var fillU = easeInOutCubic(pu);
          ox.waterLevel = fillU;
          ox.gasDensity = Math.max(0.08, 1 - fillU * 0.92);
          jarWaterMesh.visible = true;
          jarWaterMesh.scale.y = Math.max(0.02, fillU);

          // Animated splash ripple on rising water surface
          pourSplashMesh.visible = true;
          pourSplashMesh.position.y = 0.17 + 0.72 * fillU;
          var rip = (clockTime * 3.2) % 1;
          var rs = 0.6 + rip * 2.6;
          pourSplashMesh.scale.set(rs, rs, 1);
          pourSplashMat.opacity = (1 - rip) * 0.62;
          if (chipEl) chipEl.textContent = 'Pouring water into gas jar to dissolve SO₂...';
        } else if (pt < 1.68) {
          // Stop stream, right beaker & glide it cleanly away to upper right
          pourStreamMesh.visible = false;
          pourSplashMesh.visible = false;
          var ru = easeInOutCubic((pt - 1.30) / 0.38);
          waterBeakerPivot.rotation.z = 0.92 * (1 - ru);
          waterBeakerPivot.position.set(0.26 + 1.15 * ru, 3.28 + 0.65 * ru, 0);
        } else {
          waterBeakerPivot.visible = false;
          waterBeakerPivot.rotation.z = 0;
          ox.stage = 'dropping';
          oxAnim.phase = 'moveToJar';
          oxAnim.t = 0;
          oxAnim.dropperFromX = oxAnim.dropperX;
          oxAnim.dropperToX = JAR_X;
          oxAnim.dropperFromY = oxAnim.dropperY;
          oxAnim.dropperToY = DROPPER_CLEAR_Y;
          updateOxideUI();
        }
      } else if (oxAnim.phase === 'moveToJar') {
        oxAnim.t += dt;
        var mju = easeInOutCubic(Math.min(1, oxAnim.t / 0.52));
        oxAnim.dropperX = oxAnim.dropperFromX + (oxAnim.dropperToX - oxAnim.dropperFromX) * mju;
        oxAnim.dropperY = oxAnim.dropperFromY + (oxAnim.dropperToY - oxAnim.dropperFromY) * mju + Math.sin(mju * Math.PI) * 0.28;
        if (chipEl) chipEl.textContent = 'Moving eye dropper to gas jar...';
        if (oxAnim.t >= 0.54) {
          oxAnim.dropperX = JAR_X;
          oxAnim.dropperY = DROPPER_CLEAR_Y;
          oxAnim.phase = 'dipIntoJar';
          oxAnim.t = 0;
        }
      } else if (oxAnim.phase === 'dipIntoJar') {
        oxAnim.t += dt;
        var dju = easeInOutCubic(Math.min(1, oxAnim.t / 0.42));
        oxAnim.dropperX = JAR_X;
        oxAnim.dropperY = DROPPER_CLEAR_Y + (DROPPER_DIP_Y - DROPPER_CLEAR_Y) * dju;
        // Gently pinch bulb as dropper dips into the solution so it can pump liquid up
        oxAnim.squeeze = 0.85 * dju;
        if (oxAnim.t >= 0.44) {
          oxAnim.dropperY = DROPPER_DIP_Y;
          oxAnim.squeeze = 0.85;
          oxAnim.phase = 'pumpFromJar';
          oxAnim.t = 0;
        }
      } else if (oxAnim.phase === 'pumpFromJar') {
        oxAnim.t += dt;
        var pjt = oxAnim.t;
        oxAnim.dropperX = JAR_X;
        oxAnim.dropperY = DROPPER_DIP_Y;
        if (chipEl) chipEl.textContent = 'Pumping sulfurous acid (H₂SO₃) into eye dropper...';
        if (pjt < 0.20) {
          // Final quick squeeze expels tiny air bubbles into solution
          oxAnim.squeeze = 0.85 + 0.15 * (pjt / 0.20);
          var bu = pjt / 0.20;
          pumpBubbles.forEach(function (bm, idx) {
            bm.visible = true;
            var ang = idx * 1.55 + clockTime * 4;
            bm.position.set(Math.cos(ang) * (0.06 + idx * 0.02), 0.44 + bu * 0.36 + idx * 0.05, Math.sin(ang) * 0.06);
          });
        } else if (pjt < 0.78) {
          // Release bulb smoothly -> solution rises cleanly up through tip into glass barrel!
          pumpBubbles.forEach(function (bm) { bm.visible = false; });
          var su = easeInOutCubic((pjt - 0.20) / 0.58);
          oxAnim.squeeze = 1.0 * (1 - su);
          setDropperFill(su);
          // Jar water level dips slightly as liquid is drawn up
          jarWaterMesh.scale.y = Math.max(0.75, 1 - su * 0.12);
        } else {
          pumpBubbles.forEach(function (bm) { bm.visible = false; });
          oxAnim.squeeze = 0;
          setDropperFill(1);
          oxAnim.phase = 'liftFromJar';
          oxAnim.t = 0;
        }
      } else if (oxAnim.phase === 'liftFromJar') {
        oxAnim.t += dt;
        var lju = easeInOutCubic(Math.min(1, oxAnim.t / 0.42));
        oxAnim.dropperX = JAR_X;
        oxAnim.dropperY = DROPPER_DIP_Y + (DROPPER_CLEAR_Y - DROPPER_DIP_Y) * lju;
        if (oxAnim.t >= 0.44) {
          oxAnim.dropperY = DROPPER_CLEAR_Y;
          oxAnim.phase = 'moveBlue';
          oxAnim.t = 0;
          oxAnim.dropperFromX = JAR_X;
          oxAnim.dropperToX = LITMUS_BLUE_X;
          oxAnim.dropperFromY = DROPPER_CLEAR_Y;
          oxAnim.dropperToY = DROPPER_REST_Y;
          oxAnim.dropsFired = 0;
        }
      } else if (oxAnim.phase === 'moveBlue' || oxAnim.phase === 'moveRed' || oxAnim.phase === 'returnCenter') {
        oxAnim.t += dt;
        var dur = oxAnim.phase === 'moveBlue' ? 0.54 : 0.34;
        var mu = easeInOutCubic(Math.min(1, oxAnim.t / dur));
        oxAnim.dropperX = oxAnim.dropperFromX + (oxAnim.dropperToX - oxAnim.dropperFromX) * mu;
        oxAnim.dropperY = oxAnim.dropperFromY + (oxAnim.dropperToY - oxAnim.dropperFromY) * mu +
          (oxAnim.phase === 'moveBlue' ? Math.sin(mu * Math.PI) * 0.22 : 0);
        if (oxAnim.phase === 'moveBlue' && chipEl) chipEl.textContent = 'Testing sulfurous acid on Blue & Red litmus...';
        if (oxAnim.t >= dur) {
          oxAnim.dropperX = oxAnim.dropperToX;
          oxAnim.dropperY = oxAnim.dropperToY;
          oxAnim.t = 0;
          oxAnim.dropsFired = 0;
          if (oxAnim.phase === 'moveBlue') oxAnim.phase = 'squeezeBlue';
          else if (oxAnim.phase === 'moveRed') oxAnim.phase = 'squeezeRed';
          else {
            oxAnim.phase = 'idle';
            ox.stage = 'done';
            updateOxideUI();
          }
        }
      } else if (oxAnim.phase === 'squeezeBlue' || oxAnim.phase === 'squeezeRed') {
        oxAnim.t += dt;
        var isBlue = oxAnim.phase === 'squeezeBlue';
        oxAnim.squeeze = Math.sin(Math.min(1, oxAnim.t / 0.42) * Math.PI);
        if (oxAnim.dropsFired === 0 && oxAnim.t >= 0.10) {
          oxAnim.dropsFired = 1;
          setDropperFill(isBlue ? 0.80 : 0.44);
          spawnDroplet(oxAnim.dropperX, oxAnim.dropperY - DROPPER_TIP_OFFSET, PLATE_TOP_Y, '#bfe0f8', function () {
            if (isBlue) ox.mixBlue = Math.max(ox.mixBlue, 0.06);
            else        ox.mixRed  = Math.max(ox.mixRed,  0.06);
          });
        } else if (oxAnim.dropsFired === 1 && oxAnim.t >= 0.25) {
          oxAnim.dropsFired = 2;
          setDropperFill(isBlue ? 0.62 : 0.28);
          spawnDroplet(oxAnim.dropperX, oxAnim.dropperY - DROPPER_TIP_OFFSET, PLATE_TOP_Y, '#bfe0f8', null);
        }
        if (oxAnim.t >= 0.56) {
          oxAnim.squeeze = 0;
          oxAnim.t = 0;
          oxAnim.dropperFromX = oxAnim.dropperX;
          oxAnim.dropperFromY = oxAnim.dropperY;
          oxAnim.dropperToY = DROPPER_REST_Y;
          if (isBlue) {
            oxAnim.dropperToX = LITMUS_RED_X;
            oxAnim.phase = 'moveRed';
          } else {
            oxAnim.dropperToX = PLATE_X;
            oxAnim.phase = 'returnCenter';
          }
        }
      } else {
        oxAnim.squeeze += (0 - oxAnim.squeeze) * Math.min(1, dt * 12);
      }

      // Gentle swirling SO2 gas cloud opacity
      gasCloudMat.opacity = ox.gasDensity * 0.46;
      gasPuffs.forEach(function (pf, idx) {
        var a = pf.userData.ang + clockTime * (0.35 + idx * 0.04);
        pf.position.x = Math.cos(a) * 0.32;
        pf.position.z = Math.sin(a) * 0.32;
        pf.position.y = pf.userData.baseY + Math.sin(clockTime * 0.9 + idx) * 0.08;
      });

      // Falling droplets physics
      for (var i = activeDrops.length - 1; i >= 0; i--) {
        var d = activeDrops[i];
        d.vy -= 14.5 * dt;
        d.y += d.vy * dt;
        d.mesh.position.y = d.y;
        if (d.y <= d.targetY) {
          scene.remove(d.mesh);
          d.mat.dispose();
          activeDrops.splice(i, 1);
          if (d.onHit) d.onHit();
        }
      }

      // Smoothly expand radial litmus stains
      var dirty = false;
      if (ox.mixBlue > 0 && ox.mixBlue < 1) { ox.mixBlue = Math.min(1, ox.mixBlue + dt * 1.85); dirty = true; }
      if (ox.mixRed  > 0 && ox.mixRed  < 1) { ox.mixRed  = Math.min(1, ox.mixRed  + dt * 1.85); dirty = true; }
      if (dirty) refreshLitmusStrips();

      // Steady dropper (ZERO idle bobbing), pinch ONLY rubber bulb on squeeze
      dropperGroup.position.set(oxAnim.dropperX, oxAnim.dropperY, 0);
      var sq = oxAnim.squeeze;
      if (bulbGroup) bulbGroup.scale.set(1 - sq * 0.24, 1 + sq * 0.04, 1 - sq * 0.24);
      var tgtD = hoveredTarget === 'dropper' && oxAnim.phase === 'idle' && ox.stage !== 'ready' ? 0.62 : 0.0;
      dropperHighlightMat.opacity += (tgtD - dropperHighlightMat.opacity) * Math.min(1, dt * 12);
    }

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  /* ───────────────────────── Tab Switching & Shared Stage Reparenting ───────────────────────── */
  function activateTab(tabKey) {
    init3DOnce();
    activeTab = tabKey;

    clearActiveDrops();
    var stage = LAB.$('stage-' + tabKey);
    if (stage && canvas3d.parentNode !== stage) {
      stage.insertBefore(canvas3d, stage.firstChild);
      stage.appendChild(chipEl);
      stage.appendChild(toolsEl);
    }

    physicalGroup.visible = (tabKey === 'physical');
    oxideGroup.visible    = (tabKey === 'oxide');

    if (tabKey === 'physical') updatePhysicalUI();
    else updateOxideUI();
    resize3D();
  }

  var wiredPhy = false, wiredOx = false;

  LAB.register('physical', {
    init: function () {
      init3DOnce();
      if (!wiredPhy) {
        wiredPhy = true;
        LAB.seg('phy-sample', function (v) {
          phy.sample = v;
          phy.crumbled = false;
          phy.bulbOn = false;
          phy.lastTest = null;
          phyAnim.mode = 'idle';
          phyAnim.probeT = 0;
          if (hammerPivot) hammerPivot.rotation.z = HAMMER_POISED_ANG;
          rebuildSampleMeshes();
          updatePhysicalUI();
        });
        LAB.$('phy-hammer').addEventListener('click', runHammerTest);
        LAB.$('phy-circuit').addEventListener('click', runCircuitTest);
        LAB.$('phy-reset').addEventListener('click', resetPhysical);
      }
      updatePhysicalUI();
    },
    show: function () { activateTab('physical'); },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('oxide', {
    init: function () {
      init3DOnce();
      if (!wiredOx) {
        wiredOx = true;
        LAB.$('ox-burn').addEventListener('click', startBurnSulfur);
        LAB.$('ox-test').addEventListener('click', startDissolveAndTest);
        LAB.$('ox-reset').addEventListener('click', resetOxide);
      }
      updateOxideUI();
    },
    show: function () { activateTab('oxide'); },
    frame: function (dt) { step3D(dt); }
  });
})();
