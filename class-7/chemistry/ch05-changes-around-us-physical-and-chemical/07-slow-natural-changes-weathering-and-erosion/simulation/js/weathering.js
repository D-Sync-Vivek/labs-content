/* Activity 5.7: Slow Natural Changes — Weathering and Erosion (Class 7 Chemistry · Ch 5 Topic 7)
 * Three top tabs sharing one offline Three.js WebGL renderer on a warm wooden lab bench:
 *   Tab 1 (weathering): Rock Weathering Tray (Freeze-Thaw, Plant Root Wedging, Acid Rain)
 *   Tab 2 (stream):     Water Erosion Stream-Table (tilted acrylic tray, carved river, pebbles, delta)
 *   Tab 3 (wind):       Wind Erosion & Plants (mini electric fan, acrylic wind tunnel, bare soil vs grass roots)
 */
(function () {
  var activeTab = 'weathering'; // 'weathering' | 'stream' | 'wind'

  // Shared Class 6/7 wooden lab bench constants
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  // Per-tab default camera views
  var TAB_CAMS = {
    weathering: { theta: 0.22, phi: 1.08, radius: 8.6, ty: 1.15 },
    stream:     { theta: 0.16, phi: 1.06, radius: 9.1, ty: 0.95 },
    wind:       { theta: 0.12, phi: 1.10, radius: 9.0, ty: 0.88 }
  };

  var targetVec = new THREE.Vector3(0, TAB_CAMS.weathering.ty, 0);
  var cam = {
    theta: TAB_CAMS.weathering.theta, phi: TAB_CAMS.weathering.phi,
    radius: TAB_CAMS.weathering.radius, ty: TAB_CAMS.weathering.ty,
    tTheta: TAB_CAMS.weathering.theta, tPhi: TAB_CAMS.weathering.phi,
    tRadius: TAB_CAMS.weathering.radius, tTy: TAB_CAMS.weathering.ty
  };

  // Weathering agent metadata
  var AGENTS = {
    freeze: {
      name: 'Temperature / Freeze-Thaw',
      short: 'Freeze-Thaw',
      rockName: 'Layered Sandstone',
      changeType: 'Physical weathering',
      changeCls: 'neg',
      effectSummary: 'Cracks widen; sharp talus fragments split off',
      baseHex: '#9d836a',
      weatheredHex: '#8d745c',
      explainStart: 'Repeated <b>heating by day and freezing by night</b> makes water trapped inside tiny rock cracks expand when it turns to ice, slowly prying rock apart.',
      explainActive: 'As the lamp cycles between <b>warm heating</b> and <b>icy freezing</b>, expanding ice wedges push the sandstone halves apart and break off jagged fragments — a <b>physical change</b> (same rock mineral, smaller pieces).'
    },
    roots: {
      name: 'Plant Root Wedging',
      short: 'Plant Roots',
      rockName: 'Fissured Granite',
      changeType: 'Physical (biological) weathering',
      changeCls: 'neg',
      effectSummary: 'Growing roots pry fissure wide & loosen chips',
      baseHex: '#8e857a',
      weatheredHex: '#7d7469',
      explainStart: 'A seed landing in a narrow rock crack can sprout into a shrub. Over decades and centuries, its <b>thickening woody roots</b> exert enormous outward pressure.',
      explainActive: 'Thickening <b>plant roots</b> grow deep into the rock crack, acting like living wedges that pry the boulder apart into smaller stones — a slow <b>physical weathering</b> change.'
    },
    acid: {
      name: 'Acid Rain (Chemical)',
      short: 'Acid Rain',
      rockName: 'Limestone Rock',
      changeType: 'Chemical weathering',
      changeCls: 'pos',
      effectSummary: 'Limestone dissolves, rounds off & leaves mineral crust',
      baseHex: '#d8d0be',
      weatheredHex: '#e8e4d8',
      explainStart: 'Rainwater absorbs carbon dioxide and acidic gases to form weak <b>acid rain</b>, which chemically reacts with minerals like calcium carbonate in limestone.',
      explainActive: 'Weak <b>acid rain</b> reacts chemically with the limestone, forming soluble compounds that wash away, smoothing sharp rock edges and leaving a pale <b>dissolved mineral crust</b> — a <b>chemical change</b>!'
    }
  };

  var FLOW_CFG = {
    gentle:   { label: 'Gentle',     rate: 0.048, speed: 0.55, widthMul: 0.78, depthMul: 0.65, waterOp: 0.58 },
    moderate: { label: 'Moderate',   rate: 0.095, speed: 1.00, widthMul: 1.00, depthMul: 1.00, waterOp: 0.72 },
    fast:     { label: 'Fast flood', rate: 0.165, speed: 1.65, widthMul: 1.28, depthMul: 1.32, waterOp: 0.84 }
  };

  var SLOPE_CFG = {
    low:    { label: 'Low (5°)',     deg: 5,  rad: 5  * Math.PI / 180, blocks: 1, rateMul: 0.62, depthMul: 0.72 },
    medium: { label: 'Medium (11°)', deg: 11, rad: 11 * Math.PI / 180, blocks: 2, rateMul: 1.00, depthMul: 1.00 },
    steep:  { label: 'Steep (18°)',  deg: 18, rad: 18 * Math.PI / 180, blocks: 3, rateMul: 1.48, depthMul: 1.28 }
  };

  var WIND_SPEED_CFG = {
    breeze: { label: 'Steady breeze', rate: 0.075, fanSpeed: 11.0, streamSpeed: 1.4 },
    strong: { label: 'Strong wind',   rate: 0.145, fanSpeed: 21.0, streamSpeed: 2.5 }
  };

  // Independent state per tab
  var state = {
    weathering: {
      agent: 'freeze',
      years: 0,
      running: false,
      cyclePhase: 0,
      logged: {},
      setTimeSlider: null
    },
    stream: {
      flow: 'moderate',
      slope: 'medium',
      running: false,
      erosion: 0,      // 0..1 progress of channel carving
      waterTime: 0,
      log: []
    },
    wind: {
      cover: 'bare',   // 'bare' | 'grass'
      speed: 'strong', // 'breeze' | 'strong'
      fanOn: false,
      erosion: 0,      // 0..1 soil erosion progress
      fanAngle: 0,
      windTime: 0,
      log: []
    }
  };

  // Shared Three.js state
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var weatheringGroup, streamGroup, windGroup;
  var textures = {};

  // Pointer orbit & pinch zoom
  var activePointers = {};
  var pointerMode = null;
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;
  var idleTime = 0;

  // Tab 1 3D handles (Deformable seamless geological rock outcrop in clear acrylic lab tank)
  var w3d = {
    rockGeo: null, rockBasePos: null, rockMesh: null, rockMat: null,
    crackCanvas: null, crackTex: null, rockImg: null, lastRockKey: '',
    plaqueCanvas: null, plaqueTex: null, lastPlaqueKey: '',
    thermalRig: null, lampBulbMat: null, thermalLight: null,
    frostVeins: [], frostMat: null,
    shrubGroup: null, rootGroup: null,
    rainRig: null, rainDrops: [], fizzBubbles: [],
    mineralCrustMesh: null, mineralCrustMat: null,
    talus: [],
    colA: new THREE.Color(), colB: new THREE.Color(),
    warmCol: new THREE.Color(0xffb347), coldCol: new THREE.Color(0x60a5fa), curCol: new THREE.Color()
  };

  // Tab 2 3D handles
  var s3d = {
    pivotGroup: null,
    riserBlocks: [],
    riserPad: null,
    soilGeo: null, soilBaseY: null, soilPos: null, soilCols: null,
    soilNx: 44, soilNz: 24,
    waterRibbonGeo: null, waterRibbonMat: null, waterTex: null,
    spoutJetMesh: null, spoutJetMat: null,
    basinWaterMesh: null, basinWaterMat: null,
    deltaGeo: null, deltaMesh: null, deltaBasePos: null,
    pebbles: [],
    currentSlopeRad: SLOPE_CFG.medium.rad,
    lastSoilKey: '',
    clearCol: new THREE.Color(0x38bdf8), siltCol: new THREE.Color(0x7ca2a6)
  };

  // Tab 3 3D handles
  var wn3d = {
    fanBlades: null,
    fanLedMat: null,
    moundGeo: null, moundPos: null, moundBaseY: null,
    moundMesh: null,
    moundSoilMat: null, moundGrassMat: null,
    moundNx: 46, moundNz: 22,
    grassTufts: [],
    rootsGroup: null,
    streamlines: [],
    sandParticles: [],
    lastMoundKey: ''
  };

  /* ───────────────────────── Utilities ───────────────────────── */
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

  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    var t = LAB.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function loadTexturePair(src, fallbackFn, repX, repY, onLoaded) {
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
      bCtx.filter = 'grayscale(100%) contrast(140%)';
      bCtx.drawImage(img, 0, 0, 256, 256);
      bCtx.filter = 'none';
      tBump.needsUpdate = true;
      if (onLoaded) onLoaded(img);
    };
    img.src = src;
    return { albedo: tAlb, bump: tBump, canvas: cAlb };
  }

  /* ───────────────────────── Procedural Fallbacks for Nano Banana Textures ───────────────────────── */
  function makeFallbackWood(ctx, w, h) {
    ctx.fillStyle = '#8c5a34';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(75071);
    for (var p = 0; p < 5; p++) {
      var py = p * (h / 5);
      ctx.fillStyle = p % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,225,188,0.05)';
      ctx.fillRect(0, py, w, h / 5);
      ctx.fillStyle = 'rgba(42,20,8,0.18)';
      ctx.fillRect(0, py, w, 2);
    }
    for (var i = 0; i < 320; i++) {
      ctx.fillStyle = rand() > 0.42 ? 'rgba(46,22,8,0.09)' : 'rgba(205,152,98,0.08)';
      ctx.fillRect(0, rand() * h, w, 1 + rand() * 2.4);
    }
  }

  function makeFallbackSoil(ctx, w, h) {
    ctx.fillStyle = '#8b6848';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(75072);
    for (var i = 0; i < 4000; i++) {
      var x = rand() * w, y = rand() * h, r = 0.8 + rand() * 2.6;
      var pick = rand();
      ctx.fillStyle = pick < 0.35 ? 'rgba(72,48,30,0.35)' : pick < 0.72 ? 'rgba(182,146,104,0.28)' : 'rgba(122,88,58,0.32)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function makeFallbackGrass(ctx, w, h) {
    ctx.fillStyle = '#4e8a3c';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(75073);
    for (var i = 0; i < 3600; i++) {
      var x = rand() * w, y = rand() * h;
      ctx.strokeStyle = rand() > 0.45 ? 'rgba(116,176,72,0.45)' : 'rgba(46,96,34,0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 6, y - 4 - rand() * 7);
      ctx.stroke();
    }
  }

  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#edf2f8';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(75074);
    for (var i = 0; i < 800; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.28)' : 'rgba(186,200,218,0.14)';
      ctx.fillRect(rand() * w, rand() * h, 6 + rand() * 14, 4 + rand() * 10);
    }
  }

  function makeFallbackCeramic(ctx, w, h) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    var g = ctx.createRadialGradient(w * 0.4, h * 0.35, 20, w * 0.5, h * 0.5, w * 0.6);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#e6edf5');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function makeFloorTexture() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#dde5ef';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(120,140,165,0.28)';
    ctx.lineWidth = 3;
    var step = 128;
    for (var i = 0; i <= 512; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 9);
    return tex;
  }

  function makeFallbackRock(ctx, w, h) {
    ctx.fillStyle = '#a89680';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(88421);
    for (var y = 0; y < h; y += 6) {
      var shade = 158 + Math.sin(y * 0.08) * 18 + (rand() - 0.5) * 18;
      ctx.fillStyle = 'rgb(' + Math.round(shade) + ',' + Math.round(shade - 10) + ',' + Math.round(shade - 22) + ')';
      ctx.fillRect(0, y, w, 7);
    }
    for (var i = 0; i < 2400; i++) {
      var px = rand() * w, py = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(54,44,36,0.24)' : 'rgba(242,234,220,0.20)';
      ctx.fillRect(px, py, 1.5 + rand() * 2.5, 1.5 + rand() * 2.0);
    }
  }

  function makeSoftMistTexture(r, g, b) {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    var ctx = c.getContext('2d');
    var gr = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    gr.addColorStop(0.0, 'rgba(' + r + ',' + g + ',' + b + ',0.45)');
    gr.addColorStop(0.55, 'rgba(' + r + ',' + g + ',' + b + ',0.20)');
    gr.addColorStop(1.0, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 128, 128);
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  function makeDeltaSandTexture() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#c8aa82';
    ctx.fillRect(0, 0, 512, 512);
    // Subtle concentric alluvial silt & fine sand ripple bands fanning outward
    for (var r = 10; r < 512; r += 16) {
      ctx.strokeStyle = r % 32 === 0 ? 'rgba(154,122,84,0.24)' : 'rgba(232,208,172,0.22)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, r);
      ctx.lineTo(512, r);
      ctx.stroke();
    }
    var rand = seeded(44219);
    for (var i = 0; i < 3600; i++) {
      var x = rand() * 512, y = rand() * 512;
      var pick = rand();
      ctx.fillStyle = pick < 0.35 ? 'rgba(110,86,58,0.32)' : (pick < 0.72 ? 'rgba(236,216,184,0.28)' : 'rgba(148,118,82,0.28)');
      ctx.fillRect(x, y, 1.5 + rand() * 2.2, 1.5 + rand() * 2.2);
    }
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;
    return tex;
  }

  function makeWaterFlowTexture() {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#38bdf8');
    g.addColorStop(0.5, '#0ea5e9');
    g.addColorStop(1.0, '#38bdf8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    var rand = seeded(44109);
    for (var i = 0; i < 70; i++) {
      var x = rand() * 256, y = rand() * 256, len = 26 + rand() * 55;
      ctx.fillStyle = rand() > 0.35 ? 'rgba(224,242,254,0.42)' : 'rgba(255,255,255,0.52)';
      ctx.fillRect(x, y, len, 2 + rand() * 2.5);
      if (x + len > 256) ctx.fillRect(x - 256, y, len, 2 + rand() * 2.5);
    }
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3.5, 1);
    return tex;
  }

  function makeMineralCrustTexture() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    var grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 240);
    grad.addColorStop(0.0, 'rgba(246, 244, 236, 0.92)');
    grad.addColorStop(0.52, 'rgba(238, 234, 220, 0.72)');
    grad.addColorStop(0.82, 'rgba(230, 226, 212, 0.32)');
    grad.addColorStop(1.0, 'rgba(230, 226, 212, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    var rand = seeded(99311);
    for (var i = 0; i < 650; i++) {
      var a = rand() * Math.PI * 2;
      var r = 45 + rand() * 185;
      ctx.fillStyle = 'rgba(255,255,250,' + (0.25 + rand() * 0.45).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 1.5 + rand() * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  /* ───────────────────────── Shared Studio Backdrop & Wooden Lab Bench ───────────────────────── */
  function buildStudioBackdrop(wallPair) {
    var g = new THREE.Group();

    var floor = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 38),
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

    var backWall = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), wallMat);
    backWall.position.set(0, FLOOR_Y + 6.5, -5.8);
    backWall.receiveShadow = true;
    g.add(backWall);

    var sideMat = new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.92, metalness: 0.01 });
    [-12.5, 12.5].forEach(function (sx) {
      var side = new THREE.Mesh(new THREE.PlaneGeometry(16, 13), sideMat);
      side.position.set(sx, FLOOR_Y + 6.5, 1.2);
      side.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      side.receiveShadow = true;
      g.add(side);
    });

    var trimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65, metalness: 0.05 });
    var baseboard = new THREE.Mesh(new THREE.BoxGeometry(26, 0.32, 0.12), trimMat);
    baseboard.position.set(0, FLOOR_Y + 0.16, -5.74);
    baseboard.receiveShadow = true;
    g.add(baseboard);

    var rail = new THREE.Mesh(new THREE.BoxGeometry(26, 0.10, 0.08), trimMat);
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

  /* ───────────────────────── TAB 1: SEAMLESS DEFORMABLE GEOLOGICAL ROCK OUTCROP ───────────────────────── */
  function buildSeamlessRockGeometry() {
    // High-resolution single cohesive stratified rock monolith (ZERO vertical split seam at Year 0!)
    var geo = new THREE.SphereGeometry(1.0, 60, 44);
    var pos = geo.attributes.position;
    var uv  = geo.attributes.uv;
    var basePos = new Float32Array(pos.count * 3);

    for (var i = 0; i < pos.count; i++) {
      var sx = pos.getX(i), sy = pos.getY(i), sz = pos.getZ(i);

      // Asymmetric natural stratified boulder / cliff-outcrop silhouette
      var rx = sx * 1.38;
      var ry = sy * 0.92;
      var rz = sz * 0.96;

      // Multi-octave organic geology: horizontal bedding ledges + natural angular facets
      var strata = Math.sin(sy * 11.0 + sx * 1.2) * 0.048 + Math.sin(sy * 5.2 - sz * 1.1) * 0.068;
      var ridge  = Math.sin(sx * 3.1 + sz * 2.4 + 0.5) * 0.13 + Math.cos(sx * 5.4 - sy * 3.8) * 0.055;
      var shelf  = sx < 0 ? Math.sin(sy * 4.2) * 0.08 : -Math.cos(sy * 3.5) * 0.06;

      rx += (ridge + strata) * Math.sign(sx || 1) * 0.55 + shelf;
      rz += Math.cos(sx * 2.7 + sy * 2.9 + 0.8) * 0.11 + strata * 0.4;
      ry += Math.sin(sx * 2.4 - sz * 2.6 + 0.3) * 0.10;

      // Seat flat base cleanly into soil bed (y >= 0) with natural wide skirt
      ry += 0.74;
      if (ry < 0.02) ry = 0.0;
      else if (ry < 0.24) {
        var foot = 1.0 + (1.0 - ry / 0.24) * 0.14;
        rx *= foot;
        rz *= foot;
      }

      // Gently taper crown toward an asymmetric natural rock peak
      var hFrac = LAB.clamp(ry / 1.68, 0, 1);
      rx *= (1.0 - 0.28 * hFrac * hFrac);
      rz *= (1.0 - 0.24 * hFrac * hFrac);
      // Slight asymmetric summit lean so it looks truly organic (not a symmetrical pyramid)
      rx += hFrac * hFrac * 0.16;

      pos.setXYZ(i, rx, ry, rz);
      basePos[i * 3 + 0] = rx;
      basePos[i * 3 + 1] = ry;
      basePos[i * 3 + 2] = rz;

      // Smooth seamless cylindrical-top UV wrap
      var ang = Math.atan2(rz, rx);
      uv.setXY(i, (ang / (Math.PI * 2)) + 0.5, LAB.clamp(ry / 1.65, 0.02, 0.98));
    }
    pos.needsUpdate = true;
    uv.needsUpdate = true;
    geo.computeVertexNormals();
    return { geo: geo, basePos: basePos };
  }

  function makeRockChunkGeo(r, seedNum) {
    var geo = new THREE.DodecahedronGeometry(r, 1);
    var pos = geo.attributes.position;
    var rand = seeded(seedNum);
    var p1 = rand() * 6.28, p2 = rand() * 6.28;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var k = 0.82 + 0.30 * Math.sin(x * 8 + p1) * Math.cos(z * 7 + p2);
      pos.setXYZ(i, x * k * 1.15, y * k * 0.68, z * k);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function paintDynamicRockTexture(ag, p, coldAmt) {
    if (!w3d.crackCanvas) return;
    var ctx = w3d.crackCanvas.getContext('2d');
    var w = 512, h = 512;

    if (w3d.rockImg) {
      ctx.drawImage(w3d.rockImg, 0, 0, w, h);
    } else {
      makeFallbackRock(ctx, w, h);
    }

    // Tint slightly for rock type (sandstone / granite / pale limestone)
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = ag === 'acid' ? '#f3efe4' : (ag === 'roots' ? '#d4cfc7' : '#e6d3bd');
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    if (p > 0.03) {
      if (ag === 'freeze' || ag === 'roots') {
        // Organic branching jagged geological fracture network appearing as weathering progresses!
        var cr = LAB.clamp((p - 0.03) / 0.92, 0, 1);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Main jagged fault line around front-center (u ~ 0.72..0.78 on cylindrical wrap faces +Z)
        var stems = [
          [[384, 48], [378, 128], [392, 215], [374, 312], [386, 420]],
          [[378, 128], [342, 184], [318, 250]],
          [[392, 215], [430, 268], [452, 336]],
          [[374, 312], [334, 362], [308, 418]],
          [[128, 66], [136, 152], [118, 248], [134, 354]]
        ];
        stems.forEach(function (pts, idx) {
          var maxSegs = Math.max(1, Math.floor(pts.length * Math.min(1, cr * 1.25)));
          // Dark shadowed crack depth
          ctx.strokeStyle = 'rgba(26, 18, 14, ' + (0.78 * cr).toFixed(2) + ')';
          ctx.lineWidth = (idx === 0 ? 7.5 : 4.2) * (0.35 + 0.65 * cr);
          ctx.beginPath();
          for (var s = 0; s < maxSegs; s++) {
            if (s === 0) ctx.moveTo(pts[s][0], pts[s][1]);
            else ctx.lineTo(pts[s][0], pts[s][1]);
          }
          ctx.stroke();

          // In Freeze-Thaw cold cycle, glistening frosty ice rime highlights crack edges!
          if (ag === 'freeze' && coldAmt > 0.25) {
            ctx.strokeStyle = 'rgba(216, 244, 255, ' + (0.68 * cr * coldAmt).toFixed(2) + ')';
            ctx.lineWidth = (idx === 0 ? 3.5 : 2.0) * cr;
            ctx.stroke();
          }
        });

        // Subtle pale frost glaze across upper rock during Freeze-Thaw freezing phase
        if (ag === 'freeze' && coldAmt > 0.2) {
          var fg = ctx.createLinearGradient(0, 0, 0, h * 0.65);
          fg.addColorStop(0.0, 'rgba(224, 244, 255, ' + (0.36 * coldAmt * cr).toFixed(2) + ')');
          fg.addColorStop(1.0, 'rgba(224, 244, 255, 0)');
          ctx.fillStyle = fg;
          ctx.fillRect(0, 0, w, h * 0.65);
        }
        ctx.restore();
      } else if (ag === 'acid') {
        // Acid rain: pale chalky limestone karst dissolution pits & vertical rainwater solution streaks!
        var ac = LAB.clamp(p, 0, 1);
        var rA = seeded(7104);
        ctx.save();
        // Vertical rainwater rillenkarren solution flutes
        for (var fl = 0; fl < 28; fl++) {
          var fx = rA() * w;
          var fy0 = rA() * 160;
          var flen = 120 + rA() * 240;
          var lg = ctx.createLinearGradient(fx, fy0, fx, fy0 + flen);
          lg.addColorStop(0, 'rgba(248,246,238,' + (0.38 * ac).toFixed(2) + ')');
          lg.addColorStop(0.6, 'rgba(130,124,112,' + (0.26 * ac).toFixed(2) + ')');
          lg.addColorStop(1, 'rgba(130,124,112,0)');
          ctx.strokeStyle = lg;
          ctx.lineWidth = 3 + rA() * 5;
          ctx.beginPath(); ctx.moveTo(fx, fy0); ctx.lineTo(fx + (rA() - 0.5) * 14, fy0 + flen); ctx.stroke();
        }
        // Soft weathered dissolution pits
        for (var pt = 0; pt < Math.floor(ac * 60); pt++) {
          var px = rA() * w, py = 40 + rA() * 400, pr = 4 + rA() * 11;
          var pg = ctx.createRadialGradient(px, py, 1, px, py, pr);
          pg.addColorStop(0, 'rgba(96, 90, 80, ' + (0.42 * ac).toFixed(2) + ')');
          pg.addColorStop(0.65, 'rgba(232, 228, 214, ' + (0.24 * ac).toFixed(2) + ')');
          pg.addColorStop(1, 'rgba(232, 228, 214, 0)');
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }
    w3d.crackTex.needsUpdate = true;
  }

  function paintSpecimenPlaque() {
    if (!w3d.plaqueCanvas) return;
    var ctx = w3d.plaqueCanvas.getContext('2d');
    var w = w3d.plaqueCanvas.width, h = w3d.plaqueCanvas.height;
    var ag = AGENTS[state.weathering.agent];

    ctx.fillStyle = '#0f2744';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffc20e';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 44px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(ag.rockName.toUpperCase(), w * 0.5, h * 0.38);

    ctx.fillStyle = '#ffc20e';
    ctx.font = '700 26px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(ag.short.toUpperCase() + '  ·  ' + Math.round(state.weathering.years) + ' YEARS', w * 0.5, h * 0.74);

    w3d.plaqueTex.needsUpdate = true;
  }

  function buildWeatheringApparatus() {
    var g = new THREE.Group();

    // 1. Sleek Clear-Acrylic Geological Cross-Section Lab Tank (matching Tab 2's clean laboratory style!)
    var trayW = 5.0, trayD = 3.1, wallH = 0.68;
    var baseMat  = new THREE.MeshStandardMaterial({ color: 0x263244, roughness: 0.56, metalness: 0.24 });
    var frameMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.74 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.84 });
    var darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.56 });
    var acrylicMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe, roughness: 0.08, metalness: 0.12,
      transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide
    });

    // Solid dark-slate base tray (y = 0..0.08)
    var trayBottom = new THREE.Mesh(new THREE.BoxGeometry(trayW, 0.08, trayD), baseMat);
    trayBottom.position.y = 0.04;
    trayBottom.castShadow = true; trayBottom.receiveShadow = true;
    g.add(trayBottom);

    // Clear acrylic tank walls + slim aluminum rails + corner posts
    [-trayD * 0.5 + 0.02, trayD * 0.5 - 0.02].forEach(function (wz) {
      var wMesh = new THREE.Mesh(new THREE.BoxGeometry(trayW - 0.04, wallH, 0.036), acrylicMat);
      wMesh.position.set(0, 0.08 + wallH * 0.5, wz);
      wMesh.renderOrder = 4;
      g.add(wMesh);
      var rail = new THREE.Mesh(new THREE.BoxGeometry(trayW + 0.02, 0.032, 0.052), frameMat);
      rail.position.set(0, 0.08 + wallH + 0.014, wz);
      g.add(rail);
    });
    [-trayW * 0.5 + 0.02, trayW * 0.5 - 0.02].forEach(function (wx) {
      var wMesh = new THREE.Mesh(new THREE.BoxGeometry(0.036, wallH, trayD - 0.06), acrylicMat);
      wMesh.position.set(wx, 0.08 + wallH * 0.5, 0);
      wMesh.renderOrder = 4;
      g.add(wMesh);
      var rail = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.032, trayD), frameMat);
      rail.position.set(wx, 0.08 + wallH + 0.014, 0);
      g.add(rail);
    });
    [[-trayW * 0.5 + 0.02, -trayD * 0.5 + 0.02], [trayW * 0.5 - 0.02, -trayD * 0.5 + 0.02],
     [-trayW * 0.5 + 0.02,  trayD * 0.5 - 0.02], [trayW * 0.5 - 0.02,  trayD * 0.5 - 0.02]].forEach(function (cp) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.056, wallH + 0.03, 0.056), frameMat);
      post.position.set(cp[0], 0.08 + wallH * 0.5, cp[1]);
      g.add(post);
    });

    // Layered Geological Subsoil Cross-Section visible through the clear acrylic walls!
    var innerW = trayW - 0.09, innerD = trayD - 0.09;
    // Deep bedrock layer (y = 0.08..0.22)
    var bedrock = new THREE.Mesh(
      new THREE.BoxGeometry(innerW, 0.14, innerD),
      new THREE.MeshStandardMaterial({ map: textures.rock.albedo, color: 0x6b645c, roughness: 0.94 })
    );
    bedrock.position.y = 0.15;
    g.add(bedrock);

    // Middle sandy-gravel subsoil band (y = 0.22..0.34)
    var subsoil = new THREE.Mesh(
      new THREE.BoxGeometry(innerW, 0.12, innerD),
      new THREE.MeshStandardMaterial({ map: textures.soil.albedo, color: 0xb08d68, roughness: 0.94 })
    );
    subsoil.position.y = 0.28;
    g.add(subsoil);

    // Contoured rich natural topsoil mound (y = 0.34..0.48)
    var soilBedGeo = new THREE.BoxGeometry(innerW, 0.16, innerD, 28, 1, 18);
    var sbPos = soilBedGeo.attributes.position;
    for (var i = 0; i < sbPos.count; i++) {
      if (sbPos.getY(i) > 0.04) {
        var sx = sbPos.getX(i), sz = sbPos.getZ(i);
        var mound = Math.exp(-(sx * sx * 0.26 + sz * sz * 0.45)) * 0.11;
        var ripple = Math.sin(sx * 3.2 + 0.5) * Math.cos(sz * 2.8 - 0.3) * 0.014;
        sbPos.setY(i, 0.08 + mound + ripple);
      }
    }
    soilBedGeo.computeVertexNormals();
    var soilBedMat = new THREE.MeshStandardMaterial({
      map: textures.soil.albedo,
      bumpMap: textures.soil.bump,
      bumpScale: 0.026,
      color: 0xc9ab88,
      roughness: 0.94,
      metalness: 0.01
    });
    var soilBed = new THREE.Mesh(soilBedGeo, soilBedMat);
    soilBed.position.y = 0.34 + 0.08;
    soilBed.receiveShadow = true;
    g.add(soilBed);

    // Tall, crisp angled navy+gold lectern nameplate cleanly in front of tank
    var pCan = document.createElement('canvas');
    pCan.width = 768; pCan.height = 192;
    var pTex = new THREE.CanvasTexture(pCan);
    setSRGB(pTex);
    pTex.anisotropy = 4;
    w3d.plaqueCanvas = pCan;
    w3d.plaqueTex = pTex;

    var plaqueBack = new THREE.Mesh(
      new THREE.BoxGeometry(2.58, 0.56, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0b1c32, roughness: 0.55, metalness: 0.12 })
    );
    plaqueBack.position.set(0, 0.24, trayD * 0.5 + 0.28);
    plaqueBack.rotation.x = -0.64;
    plaqueBack.castShadow = true;
    plaqueBack.receiveShadow = true;
    g.add(plaqueBack);

    var plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.50, 0.50),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.35 })
    );
    plaqueFace.position.set(0, 0, 0.044);
    plaqueBack.add(plaqueFace);

    // 2. Seamless, Vertex-Deformable Stratified Rock Outcrop (Nano Banana rock-albedo.jpg + dynamic crack/karst overlay!)
    var crackCan = document.createElement('canvas');
    crackCan.width = 512; crackCan.height = 512;
    var crackTex = new THREE.CanvasTexture(crackCan);
    setSRGB(crackTex);
    crackTex.anisotropy = 4;
    w3d.crackCanvas = crackCan;
    w3d.crackTex = crackTex;

    var rImgLoad = new Image();
    rImgLoad.crossOrigin = 'anonymous';
    rImgLoad.onload = function () {
      w3d.rockImg = rImgLoad;
      w3d.lastRockKey = '';
      paintDynamicRockTexture(state.weathering.agent, state.weathering.years / 1000, 0);
    };
    rImgLoad.src = 'textures/rock-albedo.jpg';
    paintDynamicRockTexture('freeze', 0, 0);

    var built = buildSeamlessRockGeometry();
    w3d.rockGeo = built.geo;
    w3d.rockBasePos = built.basePos;

    w3d.rockMat = new THREE.MeshStandardMaterial({
      map: crackTex,
      bumpMap: textures.rock.bump,
      bumpScale: 0.045,
      color: new THREE.Color(0xffffff),
      roughness: 0.90,
      metalness: 0.03
    });
    w3d.rockMesh = new THREE.Mesh(w3d.rockGeo, w3d.rockMat);
    w3d.rockMesh.position.set(0, 0.44, 0);
    w3d.rockMesh.castShadow = true;
    w3d.rockMesh.receiveShadow = true;
    g.add(w3d.rockMesh);

    // 28 angular scree / talus rock blocks & gravel chips that detach along natural rock faces into a scree slope!
    var screeMat = new THREE.MeshStandardMaterial({
      map: textures.rock.albedo,
      bumpMap: textures.rock.bump,
      bumpScale: 0.03,
      color: new THREE.Color(AGENTS.freeze.baseHex),
      roughness: 0.92
    });
    var rand = seeded(6077);
    for (var f = 0; f < 28; f++) {
      var side = f % 2 === 0 ? -1 : 1;
      var rad = f < 6 ? (0.11 + rand() * 0.09) : (0.04 + rand() * 0.065);
      var chunk = new THREE.Mesh(makeRockChunkGeo(rad, 700 + f * 37), screeMat);
      chunk.castShadow = true; chunk.receiveShadow = true;
      chunk.visible = false;
      g.add(chunk);
      var ang = (rand() - 0.5) * 2.3 + (side < 0 ? Math.PI : 0);
      var distEnd = 1.05 + rand() * 1.05;
      var startX = side * (0.25 + rand() * 0.72);
      var startY = 0.75 + rand() * 0.95;
      var startZ = (rand() - 0.5) * 0.85;
      var endX = LAB.clamp(Math.cos(ang) * distEnd, -2.15, 2.15);
      var endZ = LAB.clamp(Math.sin(ang) * distEnd * 0.68, -1.18, 1.18);
      w3d.talus.push({
        mesh: chunk,
        mat: screeMat,
        rad: rad,
        startPos: new THREE.Vector3(startX, startY, startZ),
        endPos: new THREE.Vector3(endX, 0.48 + rad * 0.38, endZ),
        trigger: 0.08 + (f / 28) * 0.78,
        rotSpeed: new THREE.Vector3(2 + rand() * 4, 2 + rand() * 4, 2 + rand() * 4)
      });
    }

    // 3. Dissolved Pale Limestone Mineral Runoff Crust (Acid Rain only)
    w3d.mineralCrustMat = new THREE.MeshStandardMaterial({
      map: makeMineralCrustTexture(),
      transparent: true,
      opacity: 0,
      roughness: 0.92,
      depthWrite: false
    });
    w3d.mineralCrustMesh = new THREE.Mesh(new THREE.CircleGeometry(1.92, 44), w3d.mineralCrustMat);
    w3d.mineralCrustMesh.rotation.x = -Math.PI / 2;
    w3d.mineralCrustMesh.position.set(0, 0.515, 0);
    g.add(w3d.mineralCrustMesh);

    // 4a. AGENT 1 (Freeze-Thaw): Sleek Side Thermal Cycling Lamp + Subtle Frosted Ice Seams inside deepening crack
    var thermalRig = new THREE.Group();
    g.add(thermalRig);
    w3d.thermalRig = thermalRig;

    var clampL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.20), darkMetalMat);
    clampL.position.set(-2.32, 0.78, -1.15);
    thermalRig.add(clampL);

    var neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.32, 0.84, -1.15),
      new THREE.Vector3(-2.36, 1.98, -1.08),
      new THREE.Vector3(-2.00, 2.48, -0.68),
      new THREE.Vector3(-1.50, 2.38, -0.30)
    ]);
    var neckMesh = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 22, 0.032, 10, false), steelMat);
    neckMesh.castShadow = true;
    thermalRig.add(neckMesh);

    var lampHead = new THREE.Group();
    lampHead.position.set(-1.46, 2.35, -0.28);
    lampHead.lookAt(0, 1.05, 0);
    thermalRig.add(lampHead);

    var shade = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.24, 0.28, 24), darkMetalMat);
    shade.rotation.x = Math.PI / 2;
    shade.position.z = 0.08;
    shade.castShadow = true;
    lampHead.add(shade);

    w3d.lampBulbMat = new THREE.MeshStandardMaterial({
      color: 0xffd166, emissive: 0xff9f2e, emissiveIntensity: 1.1, roughness: 0.2
    });
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), w3d.lampBulbMat);
    bulb.position.z = 0.17;
    lampHead.add(bulb);

    w3d.thermalLight = new THREE.PointLight(0xffb347, 1.65, 8.0);
    w3d.thermalLight.position.set(-1.05, 1.95, -0.10);
    thermalRig.add(w3d.thermalLight);

    // Thin glistening ice-vein crystals nested strictly deep inside the carved diagonal rock fissure
    w3d.frostMat = new THREE.MeshStandardMaterial({
      color: 0xdff6ff, emissive: 0x38bdf8, emissiveIntensity: 0.25,
      roughness: 0.14, metalness: 0.10, transparent: true, opacity: 0.0
    });
    [
      { x: 0.06, y: 1.25, z:  0.42, sx: 0.05, sy: 0.34, sz: 0.14, rz:  0.18 },
      { x: 0.12, y: 1.56, z:  0.12, sx: 0.06, sy: 0.42, sz: 0.18, rz: -0.12 },
      { x: 0.02, y: 1.12, z: -0.34, sx: 0.05, sy: 0.32, sz: 0.15, rz:  0.15 }
    ].forEach(function (fv) {
      var m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 1), w3d.frostMat);
      m.position.set(fv.x, fv.y, fv.z);
      m.rotation.z = fv.rz;
      m.userData = fv;
      m.visible = false;
      g.add(m);
      w3d.frostVeins.push(m);
    });

    // 4b. AGENT 2 (Plant Roots): Organic Gnarled Sapling + Thickening 3D Roots Creeping Over & Into the Outcrop
    var shrubGroup = new THREE.Group();
    shrubGroup.position.set(0.12, 1.72, 0.04);
    var barkMat  = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.90 });
    var leafMat1 = new THREE.MeshStandardMaterial({ map: textures.grass.albedo, color: 0x3a9d46, roughness: 0.64 });
    var leafMat2 = new THREE.MeshStandardMaterial({ map: textures.grass.albedo, color: 0x52b84e, roughness: 0.60 });

    var trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.12, 0),
      new THREE.Vector3(0.05, 0.25, 0.04),
      new THREE.Vector3(-0.03, 0.58, -0.02),
      new THREE.Vector3(0.04, 0.88, 0.02)
    ]);
    var mainTrunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 14, 0.062, 10, false), barkMat);
    mainTrunk.castShadow = true;
    shrubGroup.add(mainTrunk);

    [
      { ax:  0.48, az:  0.34, h: 0.58, y: 0.36 },
      { ax: -0.44, az:  0.28, h: 0.55, y: 0.44 },
      { ax:  0.26, az: -0.48, h: 0.52, y: 0.42 },
      { ax: -0.34, az: -0.38, h: 0.50, y: 0.50 },
      { ax:  0.14, az:  0.18, h: 0.62, y: 0.62 },
      { ax: -0.18, az: -0.14, h: 0.54, y: 0.66 }
    ].forEach(function (bd, idx) {
      var br = new THREE.Group();
      br.position.set(0, bd.y, 0);
      br.rotation.set(bd.az, 0, bd.ax);
      var twig = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.035, bd.h, 8), barkMat);
      twig.position.y = bd.h * 0.5;
      twig.castShadow = true;
      br.add(twig);
      for (var lf = 0; lf < 5; lf++) {
        var puff = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.13 + (lf % 2) * 0.045, 1),
          (idx + lf) % 2 === 0 ? leafMat1 : leafMat2
        );
        puff.position.set(Math.cos(lf * 1.4) * 0.14, bd.h * (0.68 + lf * 0.10), Math.sin(lf * 1.4) * 0.14);
        puff.scale.set(1.22, 0.78, 1.08);
        puff.castShadow = true;
        br.add(puff);
      }
      shrubGroup.add(br);
    });
    w3d.shrubGroup = shrubGroup;
    g.add(shrubGroup);

    // 7 organic roots hugging the rock contours & driving into the carved fissure down to the soil!
    var rootGroup = new THREE.Group();
    rootGroup.position.set(0.12, 1.72, 0.04);
    [
      [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.08, -0.35, 0.45), new THREE.Vector3(-0.28, -0.78, 0.74), new THREE.Vector3(-0.56, -1.24, 0.96)],
      [new THREE.Vector3(0, 0, 0), new THREE.Vector3( 0.12, -0.32, 0.48), new THREE.Vector3( 0.34, -0.76, 0.76), new THREE.Vector3( 0.62, -1.24, 0.92)],
      [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.04, -0.36, -0.44), new THREE.Vector3(-0.26, -0.82, -0.72), new THREE.Vector3(-0.48, -1.24, -0.94)],
      [new THREE.Vector3(0, 0, 0), new THREE.Vector3( 0.14, -0.34, -0.40), new THREE.Vector3( 0.38, -0.80, -0.68), new THREE.Vector3( 0.58, -1.24, -0.88)],
      [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.46, -0.32,  0.10), new THREE.Vector3(-0.96, -0.78,  0.22), new THREE.Vector3(-1.32, -1.24,  0.34)],
      [new THREE.Vector3(0, 0, 0), new THREE.Vector3( 0.48, -0.30, -0.06), new THREE.Vector3( 0.98, -0.76, -0.14), new THREE.Vector3( 1.34, -1.24, -0.22)],
      [new THREE.Vector3(0, -0.04, 0), new THREE.Vector3(0.0, -0.48, 0.08), new THREE.Vector3(-0.04, -1.16, 0.14)]
    ].forEach(function (pts, rIdx) {
      var curve = new THREE.CatmullRomCurve3(pts);
      var rad = rIdx === 6 ? 0.052 : 0.034;
      var rootMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, rad, 8, false), barkMat);
      rootMesh.castShadow = true;
      rootGroup.add(rootMesh);
    });
    w3d.rootGroup = rootGroup;
    g.add(rootGroup);

    // 4c. AGENT 3 (Acid Rain): Clean Slim Brushed-Steel Rear Mist Bar + Fine Slanted Rain Streaks + Micro-Fizz
    var rainRig = new THREE.Group();
    g.add(rainRig);
    w3d.rainRig = rainRig;
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xc99d3b, roughness: 0.28, metalness: 0.82 });

    [-1.45, 1.45].forEach(function (rx) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.85, 12), steelMat);
      post.position.set(rx, 0.78 + 0.92, -1.36);
      post.castShadow = true;
      rainRig.add(post);

      var reach = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.38, 12), steelMat);
      reach.rotation.x = Math.PI / 2;
      reach.position.set(rx, 2.62, -0.68);
      rainRig.add(reach);
    });
    var rainBar = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 2.96, 16), brassMat);
    rainBar.rotation.z = Math.PI / 2;
    rainBar.position.set(0, 2.62, 0);
    rainBar.castShadow = true;
    rainRig.add(rainBar);

    [-0.96, -0.48, 0, 0.48, 0.96].forEach(function (nx) {
      var nz = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.09, 14), brassMat);
      nz.position.set(nx, 2.55, 0);
      rainRig.add(nz);
    });

    var dropGeo = new THREE.CylinderGeometry(0.006, 0.010, 0.14, 6);
    var dropMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.22,
      transparent: true, opacity: 0.62, roughness: 0.14
    });
    var dRand = seeded(9182);
    for (var d = 0; d < 52; d++) {
      var dm = new THREE.Mesh(dropGeo, dropMat);
      g.add(dm);
      w3d.rainDrops.push({
        mesh: dm,
        x0: (dRand() - 0.5) * 2.15,
        z0: (dRand() - 0.5) * 0.92,
        t: dRand(),
        speed: 1.05 + dRand() * 0.55
      });
    }

    var bubbleGeo = new THREE.SphereGeometry(0.018, 8, 8);
    var bubbleMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.78 });
    for (var b = 0; b < 24; b++) {
      var bm = new THREE.Mesh(bubbleGeo, bubbleMat);
      g.add(bm);
      w3d.fizzBubbles.push({
        mesh: bm,
        x: (dRand() - 0.5) * 1.35,
        z: (dRand() - 0.5) * 0.95,
        baseY: 0.65 + dRand() * 0.72,
        t: dRand()
      });
    }

    paintSpecimenPlaque();
    return g;
  }

  function updateWeatheringScene(dt) {
    var ws = state.weathering;
    var p = LAB.clamp(ws.years / 1000, 0, 1);
    var ag = ws.agent;

    if (ws.running && dt > 0) {
      ws.years = Math.min(1000, ws.years + dt * 155);
      ws.cyclePhase += dt * 2.2;
      // Update slider DOM directly without re-triggering LAB.range's onChange callback!
      var timeEl = LAB.$('w-time'), timeOut = LAB.$('w-time-out');
      var yr = Math.round(ws.years);
      if (timeEl) timeEl.value = yr;
      if (timeOut) timeOut.textContent = yr.toLocaleString ? yr.toLocaleString() + ' years' : yr + ' years';
      if (ws.years >= 1000) {
        ws.years = 1000;
        ws.running = false;
        logWeatheringAgent(ag, true);
      }
      updateWeatheringUI();
    } else if (p > 0 && dt > 0) {
      ws.cyclePhase += dt * 0.9;
    }

    var cycle = ws.running ? Math.sin(ws.cyclePhase) : Math.cos(p * Math.PI * 5);
    var coldAmt = smoothstep(-0.30, 0.30, -cycle);

    // Show/hide agent-specific rigs cleanly
    w3d.thermalRig.visible = (ag === 'freeze');
    w3d.shrubGroup.visible = (ag === 'roots');
    w3d.rootGroup.visible  = (ag === 'roots');
    w3d.rainRig.visible    = (ag === 'acid');

    // 1. REAL VERTEX-LEVEL ROCK WEATHERING DEFORMATION (seamless intact rock at p=0 -> weathered rock at p=1!)
    var rockKey = ag + ':' + Math.round(p * 40) + ':' + (ag === 'freeze' ? Math.round(coldAmt * 12) : 0);
    if (rockKey !== w3d.lastRockKey) {
      w3d.lastRockKey = rockKey;
      paintDynamicRockTexture(ag, p, ag === 'freeze' ? coldAmt : 0);

      var pos = w3d.rockGeo.attributes.position;
      var base = w3d.rockBasePos;
      var nCount = pos.count;

      for (var i = 0; i < nCount; i++) {
        var bx = base[i * 3 + 0];
        var by = base[i * 3 + 1];
        var bz = base[i * 3 + 2];
        var nx = bx, ny = by, nz = bz;

        if (ag === 'freeze' || ag === 'roots') {
          // Organic jagged diagonal geological fault line curving naturally through the rock
          var faultX = 0.08 + Math.sin(by * 3.2 + 0.4) * 0.09 + Math.cos(bz * 2.5) * 0.06;
          var distFault = Math.abs(bx - faultX);
          var sideSign = bx >= faultX ? 1 : -1;
          var upperFactor = smoothstep(0.18, 1.35, by);

          // Crack grooves inward along the jagged fault AND widens the cleft organically!
          var widen = smoothstep(0.06, 0.96, p) * (ag === 'freeze' ? 0.22 : 0.20) * upperFactor;
          var groove = Math.exp(-(distFault * distFault) / 0.042) * smoothstep(0.04, 0.85, p) * 0.34 * upperFactor;
          nx += sideSign * widen * smoothstep(0.05, 0.35, distFault);
          ny = Math.max(0.0, by - groove);
          // Subtle outer spalling erosion on shoulders as rock chips flake away
          var spall = smoothstep(0.20, 1.0, p) * Math.max(0, Math.sin(bx * 4.5 + bz * 3.8)) * 0.09 * upperFactor;
          nx -= Math.sign(bx || 1) * spall;
          nz -= Math.sign(bz || 1) * spall * 0.7;
        } else {
          // Acid Rain: smooth chemical dissolution — softens angular crags, carves vertical karst flutes & shrinks rock!
          var shrink = lerp(1.0, 0.72, p);
          var hShrink = lerp(1.0, 0.64, p);
          var flute = Math.sin(Math.atan2(bz, bx) * 9.0 + by * 1.4) * 0.045 * p * smoothstep(0.2, 1.1, by);
          var pit   = Math.max(0, Math.sin(bx * 6.5 + 0.7) * Math.cos(by * 5.8 - bz * 6.1)) * 0.08 * p;
          nx = bx * shrink - Math.sign(bx || 1) * (flute + pit) * 0.6;
          nz = bz * shrink - Math.sign(bz || 1) * (flute + pit) * 0.6;
          ny = Math.max(0.0, by * hShrink - pit * 0.5);
        }

        pos.setXYZ(i, nx, ny, nz);
      }
      pos.needsUpdate = true;
      w3d.rockGeo.computeVertexNormals();
    }

    w3d.rockMat.roughness = ag === 'acid' ? lerp(0.88, 0.54, p) : 0.90;

    // Tint talus rock chunks to match active rock type
    var agInfo = AGENTS[ag];
    w3d.colA.set(agInfo.baseHex);
    w3d.colB.set(agInfo.weatheredHex);
    if (w3d.talus.length) {
      w3d.talus[0].mat.color.copy(w3d.colA).lerp(w3d.colB, p);
    }

    if (ag === 'freeze') {
      w3d.curCol.copy(w3d.warmCol).lerp(w3d.coldCol, coldAmt);
      w3d.lampBulbMat.color.copy(w3d.curCol);
      w3d.lampBulbMat.emissive.copy(w3d.curCol);
      w3d.thermalLight.color.copy(w3d.curCol);
      w3d.thermalLight.intensity = (ws.running || p > 0.01) ? lerp(1.75, 1.10, coldAmt) : 0.78;

      // Subtle frosted ice veins nested strictly inside the widening jagged crack
      var iceGrow = smoothstep(0.10, 0.90, p);
      w3d.frostMat.opacity = iceGrow * lerp(0.35, 0.84, coldAmt);
      w3d.frostMat.emissiveIntensity = lerp(0.06, 0.32, coldAmt);
      w3d.frostVeins.forEach(function (m) {
        var fv = m.userData;
        m.visible = iceGrow > 0.04;
        if (m.visible) {
          m.scale.set(fv.sx * (0.5 + 1.4 * iceGrow), fv.sy * (0.4 + 0.6 * iceGrow), fv.sz * (0.5 + 0.5 * iceGrow));
        }
      });
      w3d.mineralCrustMat.opacity = 0;

    } else if (ag === 'roots') {
      w3d.frostVeins.forEach(function (m) { m.visible = false; });
      var grow = smoothstep(0.02, 0.92, p);
      w3d.shrubGroup.visible = grow > 0.01;
      w3d.shrubGroup.scale.setScalar(Math.max(0.02, 0.14 + 0.96 * grow));
      w3d.shrubGroup.position.y = 1.76 - 0.16 * grow;
      w3d.shrubGroup.rotation.z = Math.sin(idleTime * 1.7) * 0.025;

      w3d.rootGroup.visible = grow > 0.03;
      w3d.rootGroup.scale.set(
        Math.max(0.02, 0.30 + 0.82 * grow),
        Math.max(0.02, 0.25 + 0.78 * grow),
        Math.max(0.02, 0.30 + 0.82 * grow)
      );
      w3d.mineralCrustMat.opacity = 0;

    } else {
      w3d.frostVeins.forEach(function (m) { m.visible = false; });
      w3d.mineralCrustMat.opacity = smoothstep(0.06, 0.88, p) * 0.84;
      var cScale = 0.44 + 0.54 * smoothstep(0.04, 0.95, p);
      w3d.mineralCrustMesh.scale.set(cScale, cScale, 1);
    }

    // Rain droplets & fizz bubbles (Acid rain)
    var showRain = (ag === 'acid') && (ws.running || p > 0.01);
    w3d.rainDrops.forEach(function (d) {
      d.mesh.visible = showRain;
      if (!showRain) return;
      d.t = (d.t + dt * d.speed * (ws.running ? 1.55 : 0.78)) % 1;
      var y = lerp(2.50, 0.56, d.t);
      d.mesh.position.set(d.x0, y, d.z0);
    });
    w3d.fizzBubbles.forEach(function (b) {
      b.mesh.visible = showRain && p > 0.04;
      if (!b.mesh.visible) return;
      b.t = (b.t + dt * 1.4) % 1;
      var sScale = lerp(1.0, 0.72, p);
      b.mesh.position.set(b.x * sScale, b.baseY * sScale + b.t * 0.20, b.z * sScale);
      b.mesh.scale.setScalar(Math.sin(b.t * Math.PI) * 1.1 + 0.15);
    });

    // Angular scree / talus fragments tumbling down onto topsoil apron
    w3d.talus.forEach(function (tf) {
      if (ag === 'acid') {
        var diss = smoothstep(tf.trigger * 0.7, tf.trigger + 0.28, p);
        tf.mesh.visible = diss < 0.92 && p > 0.02;
        if (tf.mesh.visible) {
          tf.mesh.position.lerpVectors(tf.startPos, tf.endPos, diss * 0.42);
          tf.mesh.scale.setScalar(Math.max(0.05, (1 - diss) * 0.68));
        }
      } else {
        var u = smoothstep(tf.trigger, Math.min(1, tf.trigger + 0.22), p);
        tf.mesh.visible = u > 0.01;
        if (tf.mesh.visible) {
          tf.mesh.position.lerpVectors(tf.startPos, tf.endPos, u);
          tf.mesh.position.y += Math.sin(u * Math.PI) * 0.18;
          tf.mesh.rotation.set(u * tf.rotSpeed.x, u * tf.rotSpeed.y, u * tf.rotSpeed.z);
          tf.mesh.scale.setScalar(0.55 + 0.45 * Math.min(1, u * 2.2));
        }
      }
    });

    var plaqueKey = ag + ':' + Math.round(ws.years);
    if (plaqueKey !== w3d.lastPlaqueKey) {
      w3d.lastPlaqueKey = plaqueKey;
      paintSpecimenPlaque();
    }
  }

  /* ───────────────────────── TAB 2: WATER EROSION STREAM-TABLE ───────────────────────── */
  // Winding channel Z path as a function of u in [0, 1] along soil bed
  function channelCenterZ(u) {
    return 0.34 * Math.sin(u * Math.PI * 2.15 - 0.38) + 0.09 * Math.sin(u * Math.PI * 4.3);
  }

  function buildDeformableSoilBed(soilMat) {
    // Soil bed inside tilted stream-table tray:
    // localX in [-4.48, -1.18], localZ in [-1.18, +1.18], floor at localY = 0.08, initial top at localY = 0.56
    var nx = s3d.soilNx, nz = s3d.soilNz;
    var x0 = -4.48, x1 = -1.18, z0 = -1.18, z1 = 1.18, yBot = 0.08, yTop = 0.56;

    var positions = [];
    var uvs = [];
    var colors = [];
    var indices = [];

    // 1. Top surface grid: (nx+1) * (nz+1) vertices
    for (var iz = 0; iz <= nz; iz++) {
      var vz = iz / nz;
      var z = lerp(z0, z1, vz);
      for (var ix = 0; ix <= nx; ix++) {
        var ux = ix / nx;
        var x = lerp(x0, x1, ux);
        var naturalBump = Math.sin(ux * 11.0 + vz * 5.0) * 0.012 + Math.cos(ux * 7.0 - vz * 8.0) * 0.008;
        // Slight natural taper near the basin mouth
        var mouthDip = smoothstep(0.90, 1.0, ux) * 0.07;
        var y = yTop + naturalBump - mouthDip;
        positions.push(x, y, z);
        uvs.push(ux * 2.2, vz * 1.6);
        colors.push(0.92, 0.85, 0.76);
      }
    }
    var topCount = (nx + 1) * (nz + 1);
    for (var iz2 = 0; iz2 < nz; iz2++) {
      for (var ix2 = 0; ix2 < nx; ix2++) {
        var a = iz2 * (nx + 1) + ix2;
        var b = a + 1;
        var c = a + (nx + 1);
        var d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    // 2. Closed vertical skirts so soil cross-section is solid behind clear acrylic walls
    function addSkirt(edgeIdxList, flipWinding) {
      var baseStart = positions.length / 3;
      for (var k = 0; k < edgeIdxList.length; k++) {
        var ti = edgeIdxList[k];
        var px = positions[ti * 3], py = positions[ti * 3 + 1], pz = positions[ti * 3 + 2];
        // Duplicate top vertex + bottom vertex for crisp side normals
        positions.push(px, py, pz);
        uvs.push(k / edgeIdxList.length * 2.0, 0.8);
        colors.push(0.74, 0.63, 0.52);

        positions.push(px, yBot, pz);
        uvs.push(k / edgeIdxList.length * 2.0, 0.0);
        colors.push(0.56, 0.45, 0.36);
      }
      for (var j = 0; j < edgeIdxList.length - 1; j++) {
        var t0 = baseStart + j * 2;
        var b0 = t0 + 1;
        var t1 = t0 + 2;
        var b1 = t0 + 3;
        if (!flipWinding) indices.push(t0, b0, t1, t1, b0, b1);
        else indices.push(t0, t1, b0, t1, b1, b0);
      }
      return { baseStart: baseStart, edgeIdxList: edgeIdxList };
    }

    var frontEdge = [], backEdge = [], leftEdge = [], rightEdge = [];
    for (var fx = 0; fx <= nx; fx++) {
      frontEdge.push(nz * (nx + 1) + fx);
      backEdge.push(fx);
    }
    for (var fz = 0; fz <= nz; fz++) {
      leftEdge.push(fz * (nx + 1));
      rightEdge.push(fz * (nx + 1) + nx);
    }

    s3d.skirts = [
      addSkirt(frontEdge, false),
      addSkirt(backEdge, true),
      addSkirt(leftEdge, true),
      addSkirt(rightEdge, false)
    ];

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    s3d.soilGeo = geo;
    s3d.soilPos = geo.attributes.position;
    s3d.soilCols = geo.attributes.color;
    s3d.soilBaseY = new Float32Array(topCount);
    for (var q = 0; q < topCount; q++) {
      s3d.soilBaseY[q] = s3d.soilPos.getY(q);
    }

    var mesh = new THREE.Mesh(geo, soilMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function buildWaterRibbon() {
    // Ribbon following channelCenterZ(u) across soil bed
    var segs = 44;
    var verts = new Float32Array((segs + 1) * 2 * 3);
    var uvs = new Float32Array((segs + 1) * 2 * 2);
    var indices = [];
    for (var i = 0; i <= segs; i++) {
      var u = i / segs;
      uvs[i * 4 + 0] = u; uvs[i * 4 + 1] = 0;
      uvs[i * 4 + 2] = u; uvs[i * 4 + 3] = 1;
      if (i < segs) {
        var a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);

    s3d.waterTex = makeWaterFlowTexture();
    s3d.waterRibbonMat = new THREE.MeshStandardMaterial({
      map: s3d.waterTex,
      color: 0x7dd3fc,
      roughness: 0.14,
      metalness: 0.10,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    });
    s3d.waterRibbonGeo = geo;
    var m = new THREE.Mesh(geo, s3d.waterRibbonMat);
    m.renderOrder = 2;
    return m;
  }

  function buildSedimentDelta(soilMat) {
    // Sandy-silt alluvial delta fan strictly clamped inside catch basin walls (localX <= -0.09, localZ in [-1.14, +1.14])!
    var originX = -1.17;
    var originZ = channelCenterZ(1.0);
    var maxLocalX = -0.09; // right acrylic wall inner face is at -0.04
    var maxLocalZ =  1.14; // front/back acrylic wall inner faces are at +-1.21
    var minLocalZ = -1.14;

    var radialSegs = 22, ringSegs = 10;
    var verts = [], uvs = [], indices = [];
    for (var r = 0; r <= ringSegs; r++) {
      var rf = r / ringSegs;
      for (var a = 0; a <= radialSegs; a++) {
        var af = a / radialSegs;
        var ang = (af - 0.5) * Math.PI * 0.98;
        var lobing = 1.0 + Math.sin(ang * 3.0 + 0.4) * 0.06;
        var rad = rf * 0.96 * lobing;
        var dx = Math.cos(ang) * rad;
        var dz = Math.sin(ang) * rad;

        // Clamp strictly within acrylic catch basin walls so sand NEVER pokes outside the tank!
        var clampedX = Math.min(dx, maxLocalX - originX);
        var clampedZ = LAB.clamp(dz, minLocalZ - originZ, maxLocalZ - originZ);
        var wallMargin = Math.min(
          (maxLocalX - (originX + clampedX)) / 0.14,
          (maxLocalZ - Math.abs(originZ + clampedZ)) / 0.14
        );
        var edgeSoft = LAB.clamp(wallMargin, 0.0, 1.0);
        var y = Math.pow(1 - rf, 1.45) * 0.14 * (0.65 + 0.35 * Math.cos(ang * 0.85)) * (0.15 + 0.85 * edgeSoft);
        verts.push(clampedX, Math.max(0.002, y), clampedZ);
        uvs.push(af, rf);
      }
    }
    for (var r2 = 0; r2 < ringSegs; r2++) {
      for (var a2 = 0; a2 < radialSegs; a2++) {
        var p0 = r2 * (radialSegs + 1) + a2;
        var p1 = p0 + 1;
        var p2 = p0 + (radialSegs + 1);
        var p3 = p2 + 1;
        indices.push(p0, p1, p2, p1, p3, p2);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    var deltaMat = new THREE.MeshStandardMaterial({
      map: makeDeltaSandTexture(),
      bumpMap: textures.soil.bump,
      bumpScale: 0.014,
      color: 0xd6b892,
      roughness: 0.90,
      metalness: 0.02
    });
    var mesh = new THREE.Mesh(geo, deltaMat);
    mesh.position.set(originX, 0.084, originZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    s3d.deltaGeo = geo;
    s3d.deltaMesh = mesh;
    return mesh;
  }

  function buildStreamTableApparatus() {
    var g = new THREE.Group();

    // 1. Fixed downhill rubber cradle resting cleanly on bench at y = 0..0.14
    var rubberMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.08 });
    var cradle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 2.54), rubberMat);
    cradle.position.set(2.12, 0.07, 0);
    cradle.castShadow = true;
    cradle.receiveShadow = true;
    g.add(cradle);

    // 2. Adjustable Wooden Riser Blocks on the uphill left side (wood-albedo.jpg)
    var woodBlockMat = new THREE.MeshStandardMaterial({
      map: textures.wood.albedo,
      bumpMap: textures.wood.bump,
      bumpScale: 0.014,
      color: 0xe6ccb0,
      roughness: 0.65,
      metalness: 0.03
    });
    for (var b = 0; b < 3; b++) {
      var blk = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 2.48), woodBlockMat);
      blk.castShadow = true;
      blk.receiveShadow = true;
      g.add(blk);
      s3d.riserBlocks.push(blk);
    }
    // Thin rubber leveling pad on top of riser stack
    s3d.riserPad = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 2.44), rubberMat);
    s3d.riserPad.castShadow = true;
    g.add(s3d.riserPad);

    // 3. Tilted Stream-Table Group pivoted at downhill bottom corner (2.30, 0.14, 0)
    // Tray spans localX in [-4.60, 0.00], localZ in [-1.25, +1.25], floor at localY = 0
    var pivot = new THREE.Group();
    pivot.position.set(2.30, 0.14, 0);
    s3d.pivotGroup = pivot;
    g.add(pivot);

    var trayLen = 4.60, trayW = 2.50, wallH = 0.86;
    var baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.58, metalness: 0.22 });
    var trayBase = new THREE.Mesh(new THREE.BoxGeometry(trayLen, 0.08, trayW), baseMat);
    trayBase.position.set(-trayLen * 0.5, 0.04, 0);
    trayBase.castShadow = true;
    trayBase.receiveShadow = true;
    pivot.add(trayBase);

    // Transparent acrylic side walls + crisp aluminum corner rails
    var acrylicMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var frameMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.34, metalness: 0.72 });

    // Front & back acrylic walls
    [-1.23, 1.23].forEach(function (wz) {
      var wall = new THREE.Mesh(new THREE.BoxGeometry(trayLen, wallH, 0.04), acrylicMat);
      wall.position.set(-trayLen * 0.5, 0.08 + wallH * 0.5, wz);
      wall.renderOrder = 4;
      pivot.add(wall);

      var topRail = new THREE.Mesh(new THREE.BoxGeometry(trayLen + 0.04, 0.035, 0.06), frameMat);
      topRail.position.set(-trayLen * 0.5, 0.08 + wallH + 0.015, wz);
      pivot.add(topRail);
    });
    // Left uphill & right downhill end acrylic walls
    [-trayLen + 0.02, -0.02].forEach(function (wx) {
      var endWall = new THREE.Mesh(new THREE.BoxGeometry(0.04, wallH, trayW - 0.06), acrylicMat);
      endWall.position.set(wx, 0.08 + wallH * 0.5, 0);
      endWall.renderOrder = 4;
      pivot.add(endWall);

      var endRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, trayW), frameMat);
      endRail.position.set(wx, 0.08 + wallH + 0.015, 0);
      pivot.add(endRail);
    });
    // 4 vertical corner posts
    [[-trayLen + 0.02, -1.23], [-trayLen + 0.02, 1.23], [-0.02, -1.23], [-0.02, 1.23]].forEach(function (cp) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.06, wallH + 0.04, 0.06), frameMat);
      post.position.set(cp[0], 0.08 + wallH * 0.5, cp[1]);
      pivot.add(post);
    });

    // Subtle low clear weir sill separating soil bed from catch basin
    var sill = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, trayW - 0.10), frameMat);
    sill.position.set(-1.18, 0.12, 0);
    pivot.add(sill);

    // 4. Deformable Sloped Soil Bed (soil-albedo.jpg + vertex shading)
    var soilMat = new THREE.MeshStandardMaterial({
      map: textures.soil.albedo,
      bumpMap: textures.soil.bump,
      bumpScale: 0.028,
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02
    });
    pivot.add(buildDeformableSoilBed(soilMat));

    // 5. Flowing Water Ribbon inside channel
    pivot.add(buildWaterRibbon());

    // 6. Fan-Shaped Sediment Delta in catch basin
    pivot.add(buildSedimentDelta(soilMat));

    // 7. Catch Basin Water Pool (localX in [-1.16, -0.04])
    s3d.basinWaterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.12,
      metalness: 0.10,
      transparent: true,
      opacity: 0.54,
      depthWrite: false
    });
    s3d.basinWaterMesh = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.14, trayW - 0.10), s3d.basinWaterMat);
    s3d.basinWaterMesh.position.set(-0.61, 0.15, 0);
    s3d.basinWaterMesh.renderOrder = 3;
    pivot.add(s3d.basinWaterMesh);

    // 8. Brass Water Supply Spout at uphill end
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xc99c38, roughness: 0.28, metalness: 0.82 });
    var valveMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.25 });
    var spoutZ = channelCenterZ(0.0);

    var clamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.24), frameMat);
    clamp.position.set(-trayLen + 0.02, 0.94, spoutZ);
    pivot.add(clamp);

    var riserPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.26, 14), brassMat);
    riserPipe.position.set(-trayLen + 0.02, 1.08, spoutZ);
    pivot.add(riserPipe);

    var horizPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.42, 14), brassMat);
    horizPipe.rotation.z = Math.PI / 2;
    horizPipe.position.set(-trayLen + 0.21, 1.18, spoutZ);
    pivot.add(horizPipe);

    var nozzleTip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.16, 14), brassMat);
    nozzleTip.position.set(-trayLen + 0.40, 1.11, spoutZ);
    pivot.add(nozzleTip);

    var valveWheel = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 10, 20), valveMat);
    valveWheel.rotation.x = Math.PI / 2;
    valveWheel.position.set(-trayLen + 0.12, 1.26, spoutZ);
    pivot.add(valveWheel);

    // Animated pouring water jet arching from brass nozzle onto head of soil bed
    var jetCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-trayLen + 0.40, 1.04, spoutZ),
      new THREE.Vector3(-trayLen + 0.44, 0.80, spoutZ),
      new THREE.Vector3(-trayLen + 0.50, 0.56, spoutZ)
    ]);
    s3d.spoutJetMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.78,
      roughness: 0.1
    });
    s3d.spoutJetMesh = new THREE.Mesh(new THREE.TubeGeometry(jetCurve, 12, 0.032, 10, false), s3d.spoutJetMat);
    s3d.spoutJetMesh.visible = false;
    pivot.add(s3d.spoutJetMesh);

    // 9. Fine, natural angular river gravel & micro-pebbles that wash downhill and fan across the sandy delta!
    var pRand = seeded(3318);
    var pebColors = [0x8c7760, 0x756452, 0xa89278, 0x6b5d4e, 0x99836a, 0x827262];
    var basePebGeo = new THREE.DodecahedronGeometry(1, 0);
    for (var p = 0; p < 42; p++) {
      var pr = 0.015 + pRand() * 0.018;
      var pebMat = new THREE.MeshStandardMaterial({
        color: pebColors[p % pebColors.length],
        roughness: 0.84,
        metalness: 0.02
      });
      var pm = new THREE.Mesh(basePebGeo, pebMat);
      pm.scale.set(pr * (0.9 + pRand() * 0.5), pr * (0.48 + pRand() * 0.35), pr * (0.85 + pRand() * 0.45));
      pm.rotation.set(pRand() * 3, pRand() * 3, pRand() * 3);
      pm.castShadow = true;
      pivot.add(pm);

      var uStart = 0.06 + (p / 42) * 0.72;
      var bankSide = (p % 2 === 0 ? -1 : 1) * (0.06 + pRand() * 0.16);
      s3d.pebbles.push({
        mesh: pm,
        rad: pr,
        uStart: uStart,
        uCur: uStart,
        bankOffset: bankSide,
        threshold: 0.04 + pRand() * 0.38,
        speedMul: 0.62 + pRand() * 0.72,
        endDeltaAng: (pRand() - 0.5) * 1.45,
        endDeltaR: 0.14 + Math.sqrt(pRand()) * 0.84
      });
    }

    updateStreamRisers(SLOPE_CFG.medium.rad);
    updateStreamGeometry(0);
    return g;
  }

  function updateStreamRisers(slopeRad) {
    // Exact geometric contact: tray underside sits at localY = 0, pivoted at (2.30, 0.14, 0)
    s3d.pivotGroup.rotation.z = -slopeRad;

    var contactLocalX = -4.08;
    var wx = 2.30 + contactLocalX * Math.cos(slopeRad);
    var cosA = Math.cos(slopeRad), sinA = Math.sin(slopeRad);
    // Rightmost corner of the horizontal riser stack (width = 0.68 -> half = 0.34) sits under tray:
    var underRightH = 0.14 + (Math.abs(contactLocalX) - 0.35 / cosA) * sinA;
    var padH = 0.05;
    var stackH = Math.max(0.14, underRightH - 0.01);
    var numBlocks = SLOPE_CFG[state.stream.slope].blocks;
    var eachH = stackH / numBlocks;

    for (var i = 0; i < 3; i++) {
      var blk = s3d.riserBlocks[i];
      if (i < numBlocks) {
        blk.visible = true;
        blk.scale.set(1, eachH / 0.36, 1);
        blk.position.set(wx, eachH * (i + 0.5), 0);
      } else {
        blk.visible = false;
      }
    }
    // Tilted rubber leveling cradle pad meets exact underside of tilted tray
    var trayUnderY = 0.14 + Math.abs(contactLocalX) * sinA;
    s3d.riserPad.position.set(wx - sinA * (padH * 0.5), trayUnderY - cosA * (padH * 0.5), 0);
    s3d.riserPad.rotation.z = -slopeRad;
  }

  function updateStreamGeometry(dt) {
    var ss = state.stream;
    var fCfg = FLOW_CFG[ss.flow];
    var slCfg = SLOPE_CFG[ss.slope];

    // Smoothly tilt tray toward selected slope angle
    s3d.currentSlopeRad = lerp(s3d.currentSlopeRad, slCfg.rad, dt > 0 ? Math.min(1, dt * 8) : 1);
    updateStreamRisers(s3d.currentSlopeRad);

    var combinedIntensity = LAB.clamp(fCfg.depthMul * slCfg.depthMul, 0.48, 1.55);

    if (ss.running && dt > 0) {
      ss.waterTime += dt * fCfg.speed * (0.7 + slCfg.rateMul * 0.45);
      ss.erosion = Math.min(1, ss.erosion + dt * fCfg.rate * slCfg.rateMul);
      if (ss.erosion >= 1) {
        ss.running = false;
        logStreamTrial(true);
      }
      updateStreamUI();
    }

    var e = ss.erosion;
    var maxDepth = (0.05 + 0.25 * combinedIntensity) * smoothstep(0.0, 1.0, e);
    var halfWidth = 0.14 + 0.19 * fCfg.widthMul * (0.30 + 0.70 * e);
    var x0 = -4.48, x1 = -1.18, z0 = -1.18, z1 = 1.18;

    // 1. Update deformable soil bed top surface & wet channel shading only when parameters changed
    var soilKey = e.toFixed(4) + ':' + ss.flow + ':' + ss.slope + ':' + (ss.running ? 1 : 0);
    if (soilKey !== s3d.lastSoilKey) {
      s3d.lastSoilKey = soilKey;
      var nx = s3d.soilNx, nz = s3d.soilNz;
      var pos = s3d.soilPos, cols = s3d.soilCols, baseY = s3d.soilBaseY;

      for (var iz = 0; iz <= nz; iz++) {
        var vz = iz / nz;
        var z = lerp(z0, z1, vz);
        for (var ix = 0; ix <= nx; ix++) {
          var ux = ix / nx;
          var idx = iz * (nx + 1) + ix;
          var cz = channelCenterZ(ux);
          var dist = Math.abs(z - cz);
          var valleyProfile = 0.65 + 0.42 * smoothstep(0.05, 0.85, ux);
          var carve = Math.exp(-(dist * dist) / (2 * halfWidth * halfWidth * 0.48));
          var dY = maxDepth * valleyProfile * carve;
          var bankBump = Math.exp(-Math.pow((dist - halfWidth * 1.15) / 0.12, 2)) * maxDepth * 0.08;
          var newY = Math.max(0.11, baseY[idx] - dY + bankBump);
          pos.setY(idx, newY);

          var wet = (ss.running || e > 0.01) ? smoothstep(halfWidth * 1.25, halfWidth * 0.35, dist) : 0;
          cols.setXYZ(idx, lerp(0.92, 0.48, wet), lerp(0.85, 0.39, wet), lerp(0.76, 0.31, wet));
        }
      }

      s3d.skirts.forEach(function (sk) {
        for (var k = 0; k < sk.edgeIdxList.length; k++) {
          var topIdx = sk.edgeIdxList[k];
          var skirtTopVert = sk.baseStart + k * 2;
          pos.setY(skirtTopVert, pos.getY(topIdx));
        }
      });
      pos.needsUpdate = true;
      cols.needsUpdate = true;
      s3d.soilGeo.computeVertexNormals();

      // Update flowing water ribbon geometry
      var wPos = s3d.waterRibbonGeo.attributes.position;
      var segs = 44;
      for (var i = 0; i <= segs; i++) {
        var u = i / segs;
        var wx = lerp(x0 + 0.02, x1 + 0.05, u);
        var cz2 = channelCenterZ(u);
        var valleyP = 0.65 + 0.42 * smoothstep(0.05, 0.85, u);
        var floorY = 0.56 - smoothstep(0.90, 1.0, u) * 0.07 - maxDepth * valleyP;
        var waterY = Math.max(0.14, floorY + (ss.running ? 0.045 : 0.018));
        var wHalf = halfWidth * (ss.running ? 0.72 : 0.46) * (0.85 + 0.25 * u);
        wPos.setXYZ(i * 2 + 0, wx, waterY, cz2 - wHalf);
        wPos.setXYZ(i * 2 + 1, wx, waterY, cz2 + wHalf);
      }
      wPos.needsUpdate = true;
      s3d.waterRibbonGeo.computeVertexNormals();
    }

    s3d.waterRibbonMat.opacity = ss.running ? fCfg.waterOp : (e > 0.02 ? 0.34 : 0.0);
    s3d.waterTex.offset.x = -ss.waterTime * 1.15;

    // Pouring spout jet visibility & gentle wobble
    s3d.spoutJetMesh.visible = ss.running;
    if (ss.running) {
      var jetScale = 0.78 + 0.35 * fCfg.widthMul + Math.sin(ss.waterTime * 18) * 0.06;
      s3d.spoutJetMesh.scale.set(1, 1, jetScale);
    }

    // 3. Grow fan-shaped Sediment Delta strictly inside catch basin walls (scale capped <= 1.0!) & tint Catch Basin water
    var deltaAmt = smoothstep(0.04, 1.0, e) * LAB.clamp(combinedIntensity * 0.82, 0.45, 1.0);
    s3d.deltaMesh.visible = deltaAmt > 0.01;
    s3d.deltaMesh.scale.set(
      Math.max(0.02, Math.min(1.0, deltaAmt)),
      Math.max(0.02, deltaAmt * 1.05),
      Math.max(0.02, Math.min(1.0, deltaAmt))
    );

    var basinLevel = 0.14 + 0.11 * smoothstep(0.0, 0.85, e);
    s3d.basinWaterMesh.scale.y = basinLevel / 0.14;
    s3d.basinWaterMesh.position.y = 0.08 + basinLevel * 0.5;
    s3d.basinWaterMat.color.copy(s3d.clearCol).lerp(s3d.siltCol, Math.min(1, deltaAmt * 0.72));

    // 4. Roll 3D river pebbles downhill along winding channel into delta mouth
    s3d.pebbles.forEach(function (pb) {
      if (ss.running && dt > 0 && e > pb.threshold * 0.6) {
        var step = dt * fCfg.rate * slCfg.rateMul * pb.speedMul * 1.35;
        pb.uCur = Math.min(1.16, pb.uCur + step);
        pb.mesh.rotation.z -= step * 14;
        pb.mesh.rotation.x += step * 7;
      }
      if (pb.uCur <= 1.0) {
        var px = lerp(x0 + 0.08, x1, pb.uCur);
        var czP = channelCenterZ(pb.uCur);
        var inChan = smoothstep(pb.uStart, pb.uStart + 0.12, pb.uCur);
        var pz = czP + pb.bankOffset * (1 - inChan * 0.78);
        var distP = Math.abs(pz - czP);
        var vProf = 0.65 + 0.42 * smoothstep(0.05, 0.85, pb.uCur);
        var carveP = Math.exp(-(distP * distP) / (2 * halfWidth * halfWidth * 0.48));
        var surfY = Math.max(0.11, 0.56 - smoothstep(0.90, 1.0, pb.uCur) * 0.07 - maxDepth * vProf * carveP);
        pb.mesh.position.set(px, surfY + pb.rad * 0.65, pz);
      } else {
        // Rested naturally on the sandy alluvial delta fan strictly INSIDE the acrylic catch basin walls!
        var dr = pb.endDeltaR * Math.max(0.25, deltaAmt);
        var dx = LAB.clamp(-1.15 + Math.cos(pb.endDeltaAng) * dr, -1.14, -0.14);
        var dz = LAB.clamp(channelCenterZ(1.0) + Math.sin(pb.endDeltaAng) * dr, -1.08, 1.08);
        var rfNorm = LAB.clamp(Math.hypot(dx + 1.17, dz - channelCenterZ(1.0)) / 0.96, 0, 1);
        var dy = 0.086 + Math.pow(1 - rfNorm, 1.45) * 0.13 * deltaAmt + pb.rad * 0.40;
        pb.mesh.position.set(dx, dy, dz);
      }
    });
  }

  /* ───────────────────────── TAB 3: WIND EROSION & PLANTS ───────────────────────── */
  function buildElectricLabFan() {
    var fan = new THREE.Group();
    fan.position.set(-2.92, 0, 0);

    var navyMat = new THREE.MeshStandardMaterial({ color: 0x0f2c59, roughness: 0.42, metalness: 0.28 });
    var chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.82 });
    var bladeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.18, side: THREE.DoubleSide });
    var darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.35 });

    // Weighted circular lab base sitting cleanly on y = 0..0.14
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.14, 24), navyMat);
    base.position.y = 0.07;
    base.castShadow = true;
    base.receiveShadow = true;
    fan.add(base);

    // Status LED on base front
    wn3d.fanLedMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0x000000,
      emissiveIntensity: 0.0,
      roughness: 0.3
    });
    var led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), wn3d.fanLedMat);
    led.position.set(0.32, 0.14, 0.22);
    fan.add(led);

    // Sturdy chrome stand neck
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.82, 16), chromeMat);
    neck.position.y = 0.14 + 0.41;
    neck.castShadow = true;
    fan.add(neck);

    // Motor housing cylinder centered at y = 0.96, facing +x
    var motor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.42, 20), navyMat);
    motor.rotation.z = Math.PI / 2;
    motor.position.set(-0.08, 0.96, 0);
    motor.castShadow = true;
    fan.add(motor);

    // Protective outer cylindrical shroud & safety rings (front at local x = +0.52 -> world x = -2.40, 0.22 gap before tray!)
    var shroud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.64, 0.34, 28, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.55, side: THREE.DoubleSide })
    );
    shroud.rotation.z = Math.PI / 2;
    shroud.position.set(0.32, 0.96, 0);
    shroud.castShadow = true;
    fan.add(shroud);

    // Front wire safety rings & cross-spokes
    [0.24, 0.44, 0.63].forEach(function (rr) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.014, 8, 28), chromeMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(0.49, 0.96, 0);
      fan.add(ring);
    });
    for (var sp = 0; sp < 4; sp++) {
      var spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.26, 6), chromeMat);
      spoke.position.set(0.49, 0.96, 0);
      spoke.rotation.x = sp * Math.PI / 4;
      fan.add(spoke);
    }

    // Spinning 5-blade rotor hub
    var rotor = new THREE.Group();
    rotor.position.set(0.30, 0.96, 0);
    var hub = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), darkMat);
    hub.scale.set(1.2, 1, 1);
    rotor.add(hub);

    var bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.quadraticCurveTo(0.18, 0.24, 0.08, 0.52);
    bladeShape.quadraticCurveTo(-0.08, 0.56, -0.14, 0.36);
    bladeShape.quadraticCurveTo(-0.12, 0.14, 0, 0);
    var bladeGeo = new THREE.ShapeGeometry(bladeShape);

    for (var b = 0; b < 5; b++) {
      var pivot = new THREE.Group();
      pivot.rotation.x = (b / 5) * Math.PI * 2;
      var bm = new THREE.Mesh(bladeGeo, bladeMat);
      bm.rotation.y = Math.PI / 2 - 0.38; // pitched aerodynamic blade
      pivot.add(bm);
      rotor.add(pivot);
    }
    wn3d.fanBlades = rotor;
    fan.add(rotor);

    return fan;
  }

  function makeWindMoundHeight(x, z, erosionAmt, cover) {
    // Sculpted sandy mound peaking around x = -0.62, tapering cleanly to flat collector zone (x > 1.15)
    // Bare soil loses ~52% crest height & piles up downwind; Grass & plant roots retains ~94% height!
    var protect = cover === 'grass' ? 0.12 : 1.0;
    var effE = erosionAmt * protect;

    var dx = (x + 0.62) / 1.08;
    var dz = z / 0.98;
    var baseBell = Math.exp(-(dx * dx * 1.15 + dz * dz * 0.65));
    var crestH = lerp(0.72, 0.28, effE);
    // Windward face scours faster than leeward tail
    var windScour = x < -0.55 ? (1.0 - 0.28 * effE * smoothstep(-1.8, -0.55, x)) : 1.0;
    var moundY = 0.22 + baseBell * crestH * windScour;

    // Downwind sand drift dune building in collector bin (x in [0.95, 2.55])
    var driftDx = (x - 1.88) / 0.62;
    var driftDz = z / 1.08;
    var driftBell = Math.exp(-(driftDx * driftDx * 1.25 + driftDz * driftDz * 0.45));
    var driftY = driftBell * (0.34 * effE);

    // Subtle sand wind ripples on bare eroded soil
    var ripple = cover === 'bare' ? Math.sin(x * 16.0 + z * 2.0) * 0.012 * effE : 0;

    return Math.max(0.16, moundY + driftY + ripple);
  }

  function buildWindMoundMesh() {
    var nx = wn3d.moundNx, nz = wn3d.moundNz;
    var x0 = -2.08, x1 = 2.68, z0 = -1.21, z1 = 1.21, yBot = 0.10;

    var positions = [], uvs = [];
    var topMoundIndices = [], otherIndices = [];
    for (var iz = 0; iz <= nz; iz++) {
      var vz = iz / nz;
      var z = lerp(z0, z1, vz);
      for (var ix = 0; ix <= nx; ix++) {
        var ux = ix / nx;
        var x = lerp(x0, x1, ux);
        var y = makeWindMoundHeight(x, z, 0, 'bare');
        positions.push(x, y, z);
        uvs.push(ux * 2.4, vz * 1.4);
      }
    }
    for (var iz2 = 0; iz2 < nz; iz2++) {
      for (var ix2 = 0; ix2 < nx; ix2++) {
        var a = iz2 * (nx + 1) + ix2;
        var b = a + 1, c = a + (nx + 1), d = c + 1;
        var quadMidX = lerp(x0, x1, (ix2 + 0.5) / nx);
        // Group 0: vegetated mound top (x <= 1.00); Group 1: downwind catcher + all vertical soil profiles
        if (quadMidX <= 1.00) topMoundIndices.push(a, c, b, b, c, d);
        else otherIndices.push(a, c, b, b, c, d);
      }
    }

    // Solid cross-section side skirts (always brown soil so roots show clearly behind acrylic wall!)
    wn3d.skirts = [];
    function addSkirt(edgeIdxList, flipWinding) {
      var baseStart = positions.length / 3;
      for (var k = 0; k < edgeIdxList.length; k++) {
        var ti = edgeIdxList[k];
        var px = positions[ti * 3], py = positions[ti * 3 + 1], pz = positions[ti * 3 + 2];
        positions.push(px, py, pz);
        uvs.push(k / edgeIdxList.length * 2.2, 0.85);
        positions.push(px, yBot, pz);
        uvs.push(k / edgeIdxList.length * 2.2, 0.05);
      }
      for (var j = 0; j < edgeIdxList.length - 1; j++) {
        var t0 = baseStart + j * 2, b0 = t0 + 1, t1 = t0 + 2, b1 = t0 + 3;
        if (!flipWinding) otherIndices.push(t0, b0, t1, t1, b0, b1);
        else otherIndices.push(t0, t1, b0, t1, b1, b0);
      }
      wn3d.skirts.push({ baseStart: baseStart, edgeIdxList: edgeIdxList });
    }

    var frontEdge = [], backEdge = [], leftEdge = [], rightEdge = [];
    for (var fx = 0; fx <= nx; fx++) { frontEdge.push(nz * (nx + 1) + fx); backEdge.push(fx); }
    for (var fz = 0; fz <= nz; fz++) { leftEdge.push(fz * (nx + 1)); rightEdge.push(fz * (nx + 1) + nx); }
    addSkirt(frontEdge, false);
    addSkirt(backEdge, true);
    addSkirt(leftEdge, true);
    addSkirt(rightEdge, false);

    var combinedIndices = topMoundIndices.concat(otherIndices);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(combinedIndices);
    geo.addGroup(0, topMoundIndices.length, 0);
    geo.addGroup(topMoundIndices.length, otherIndices.length, 1);
    geo.computeVertexNormals();

    wn3d.moundGeo = geo;
    wn3d.moundPos = geo.attributes.position;

    wn3d.moundSoilMat = new THREE.MeshStandardMaterial({
      map: textures.soil.albedo,
      bumpMap: textures.soil.bump,
      bumpScale: 0.025,
      color: 0xd9be93, // warm sandy topsoil
      roughness: 0.94,
      metalness: 0.01
    });

    wn3d.moundSoilSideMat = new THREE.MeshStandardMaterial({
      map: textures.soil.albedo,
      bumpMap: textures.soil.bump,
      bumpScale: 0.025,
      color: 0xb8966b, // slightly deeper soil profile tone behind clear acrylic wall
      roughness: 0.95,
      metalness: 0.01
    });

    wn3d.moundGrassMat = new THREE.MeshStandardMaterial({
      map: textures.grass.albedo,
      bumpMap: textures.grass.bump,
      bumpScale: 0.024,
      color: 0xd8f0cb,
      roughness: 0.88,
      metalness: 0.02
    });

    var mesh = new THREE.Mesh(geo, [wn3d.moundSoilMat, wn3d.moundSoilSideMat]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    wn3d.moundMesh = mesh;
    return mesh;
  }

  function makeCollectorRulerTexture() {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 128);
    ctx.fillStyle = 'rgba(0, 33, 71, 0.78)';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DRIFT CATCHER', 128, 22);

    ctx.strokeStyle = 'rgba(0, 33, 71, 0.65)';
    ctx.lineWidth = 2.5;
    for (var i = 0; i <= 4; i++) {
      var y = 112 - i * 20;
      ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(54, y); ctx.stroke();
      ctx.textAlign = 'left';
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.fillText((i * 2) + ' cm', 62, y + 5);
    }
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  function buildWindTunnelApparatus() {
    var g = new THREE.Group();

    // 1. 3D Mini Electric Lab Fan on left
    g.add(buildElectricLabFan());

    // 2. 3D Acrylic Wind-Tunnel Sand Tray (x in [-2.18, +2.78], z in [-1.30, +1.30])
    var trayLen = 4.96, trayW = 2.60, wallH = 1.32, cx = 0.30;
    var slateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.60, metalness: 0.22 });
    var frameMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.34, metalness: 0.74 });
    var acrylicMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    // Base plate (y = 0..0.10)
    var basePlate = new THREE.Mesh(new THREE.BoxGeometry(trayLen, 0.10, trayW), slateMat);
    basePlate.position.set(cx, 0.05, 0);
    basePlate.castShadow = true;
    basePlate.receiveShadow = true;
    g.add(basePlate);

    // Clear front & back acrylic tunnel walls
    [-1.27, 1.27].forEach(function (wz) {
      var wall = new THREE.Mesh(new THREE.BoxGeometry(trayLen, wallH, 0.04), acrylicMat);
      wall.position.set(cx, 0.10 + wallH * 0.5, wz);
      wall.renderOrder = 4;
      g.add(wall);

      var rail = new THREE.Mesh(new THREE.BoxGeometry(trayLen + 0.04, 0.04, 0.06), frameMat);
      rail.position.set(cx, 0.10 + wallH + 0.02, wz);
      g.add(rail);
    });
    // Acrylic roof top cover (partial open clear hood for authentic wind tunnel feel)
    var topAcrylic = new THREE.Mesh(new THREE.BoxGeometry(trayLen - 0.08, 0.03, trayW - 0.08), acrylicMat);
    topAcrylic.position.set(cx, 0.10 + wallH + 0.01, 0);
    topAcrylic.renderOrder = 4;
    g.add(topAcrylic);

    // Right downwind porous catcher screen (lets air pass, catches blown sand)
    var screenMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.5,
      metalness: 0.5,
      transparent: true,
      opacity: 0.30,
      wireframe: true
    });
    var rightScreen = new THREE.Mesh(new THREE.PlaneGeometry(trayW - 0.10, wallH - 0.06, 14, 10), screenMat);
    rightScreen.rotation.y = Math.PI / 2;
    rightScreen.position.set(2.76, 0.10 + wallH * 0.5, 0);
    g.add(rightScreen);

    // Low divider lip at x = 1.02 separating mound zone from downwind drift catcher
    var divLip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, trayW - 0.14), frameMat);
    divLip.position.set(1.02, 0.16, 0);
    g.add(divLip);

    // Engraved drift gauge decal on front acrylic wall over collector bin
    var gauge = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.62),
      new THREE.MeshBasicMaterial({ map: makeCollectorRulerTexture(), transparent: true, depthWrite: false })
    );
    gauge.position.set(1.92, 0.44, 1.30);
    gauge.renderOrder = 5;
    g.add(gauge);

    // 4 vertical corner posts
    [[-2.16, -1.27], [-2.16, 1.27], [2.76, -1.27], [2.76, 1.27]].forEach(function (cp) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.06, wallH + 0.06, 0.06), frameMat);
      post.position.set(cp[0], 0.10 + wallH * 0.5, cp[1]);
      g.add(post);
    });

    // 3. Sculpted Deformable Sand/Soil Mound + Downwind Drift Bed
    g.add(buildWindMoundMesh());

    // 4. Lush 3D Grass Blade Tufts (visible when cover === 'grass')
    var grassMat1 = new THREE.MeshStandardMaterial({ color: 0x2f853c, roughness: 0.72, side: THREE.DoubleSide });
    var grassMat2 = new THREE.MeshStandardMaterial({ color: 0x4ca64c, roughness: 0.68, side: THREE.DoubleSide });
    var bladeGeo = new THREE.ConeGeometry(0.026, 0.24, 4);
    bladeGeo.translate(0, 0.12, 0);

    var gRand = seeded(4592);
    for (var gt = 0; gt < 48; gt++) {
      var gx = -1.78 + gRand() * 2.52;
      var gz = -1.04 + gRand() * 2.08;
      var tuft = new THREE.Group();
      for (var bl = 0; bl < 4; bl++) {
        var blade = new THREE.Mesh(bladeGeo, (gt + bl) % 2 === 0 ? grassMat1 : grassMat2);
        blade.rotation.set((gRand() - 0.5) * 0.35, bl * 1.57 + gRand() * 0.4, (gRand() - 0.5) * 0.35);
        blade.scale.setScalar(0.8 + gRand() * 0.55);
        tuft.add(blade);
      }
      var gy = makeWindMoundHeight(gx, gz, 0, 'grass');
      tuft.position.set(gx, gy - 0.02, gz);
      tuft.visible = false;
      g.add(tuft);
      wn3d.grassTufts.push({ group: tuft, x: gx, z: gz, phase: gRand() * 6.28 });
    }

    // 5. Visible Underground 3D Plant Roots pressed cleanly behind the front clear acrylic wall (z = 1.222)
    var rootsGroup = new THREE.Group();
    var rootMat = new THREE.MeshStandardMaterial({ color: 0xe6d5b8, roughness: 0.85 });
    var rRand = seeded(7712);
    for (var rt = 0; rt < 22; rt++) {
      var rx = -1.72 + (rt / 21) * 2.42;
      var topY = makeWindMoundHeight(rx, 1.18, 0, 'grass') - 0.01;
      var depth = 0.22 + rRand() * 0.30;
      var midX = rx + (rRand() - 0.5) * 0.16;
      var endX = midX + (rRand() - 0.5) * 0.22;
      var rCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx, topY, 1.222),
        new THREE.Vector3(midX, Math.max(0.14, topY - depth * 0.52), 1.224),
        new THREE.Vector3(endX, Math.max(0.13, topY - depth), 1.222)
      ]);
      var rootTube = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 8, 0.011, 5, false), rootMat);
      rootsGroup.add(rootTube);

      // Lateral branching root hair
      var branchCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(midX, Math.max(0.15, topY - depth * 0.48), 1.224),
        new THREE.Vector3(midX + (rt % 2 === 0 ? 0.16 : -0.16), Math.max(0.13, topY - depth * 0.82), 1.222)
      ]);
      rootsGroup.add(new THREE.Mesh(new THREE.TubeGeometry(branchCurve, 5, 0.007, 4, false), rootMat));
    }
    rootsGroup.visible = false;
    wn3d.rootsGroup = rootsGroup;
    g.add(rootsGroup);

    // 6. Translucent Wind Streamlines sweeping from fan across mound
    var streamMatBase = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    for (var sl = 0; sl < 9; sl++) {
      var sz = -0.82 + (sl / 8) * 1.64;
      var sy = 0.72 + (sl % 3) * 0.22;
      var sCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.32, sy, sz * 0.55),
        new THREE.Vector3(-1.35, sy + 0.08, sz * 0.85),
        new THREE.Vector3(-0.55, sy + 0.34, sz),
        new THREE.Vector3( 0.85, sy + 0.16, sz),
        new THREE.Vector3( 2.55, sy + 0.04, sz)
      ]);
      var matClone = streamMatBase.clone();
      var ribbon = new THREE.Mesh(new THREE.TubeGeometry(sCurve, 26, 0.014, 6, false), matClone);
      ribbon.visible = false;
      g.add(ribbon);
      wn3d.streamlines.push({ mesh: ribbon, mat: matClone, phase: sl * 0.72 });
    }

    // 7. 120 Drifting Golden Sand Grains blowing off mound downwind
    var sandGeo = new THREE.SphereGeometry(0.022, 6, 6);
    var sandMat = new THREE.MeshStandardMaterial({ color: 0xe5b96f, roughness: 0.82 });
    var sRand = seeded(5519);
    for (var sp = 0; sp < 120; sp++) {
      var sm = new THREE.Mesh(sandGeo, sandMat);
      sm.visible = false;
      g.add(sm);
      wn3d.sandParticles.push({
        mesh: sm,
        t: sRand(),
        speed: 0.48 + sRand() * 0.65,
        startX: -1.45 + sRand() * 1.45,
        z: (sRand() - 0.5) * 1.95,
        lift: 0.16 + sRand() * 0.48,
        endX: 1.08 + sRand() * 1.52,
        dustOnly: sp < 14 // only these few sparse motes drift when grass covers soil
      });
    }

    return g;
  }

  function updateWindScene(dt) {
    var ws = state.wind;
    var spCfg = WIND_SPEED_CFG[ws.speed];
    var isGrass = (ws.cover === 'grass');

    if (ws.fanOn && dt > 0) {
      ws.fanAngle += dt * spCfg.fanSpeed;
      ws.windTime += dt * spCfg.streamSpeed;
      ws.erosion = Math.min(1, ws.erosion + dt * spCfg.rate);
      if (ws.erosion >= 1) {
        ws.fanOn = false;
        logWindTrial(true);
      }
      updateWindUI();
    } else if (dt > 0) {
      // Gently coast fan blades to stop
      ws.fanAngle += dt * 0.0;
    }

    // Fan blade spin + green LED indicator
    wn3d.fanBlades.rotation.x = ws.fanAngle;
    if (ws.fanOn) {
      wn3d.fanLedMat.color.setHex(0x22c55e);
      wn3d.fanLedMat.emissive.setHex(0x16a34a);
      wn3d.fanLedMat.emissiveIntensity = 1.1;
    } else {
      wn3d.fanLedMat.color.setHex(0x64748b);
      wn3d.fanLedMat.emissive.setHex(0x000000);
      wn3d.fanLedMat.emissiveIntensity = 0;
    }

    // Switch top mound material while keeping vertical cross-section & drift bin rich brown soil
    wn3d.moundMesh.material[0] = isGrass ? wn3d.moundGrassMat : wn3d.moundSoilMat;
    wn3d.rootsGroup.visible = isGrass;

    // Deform sand mound & downwind drift bed only when erosion or cover changes
    var moundKey = ws.erosion.toFixed(4) + ':' + ws.cover;
    if (moundKey !== wn3d.lastMoundKey) {
      wn3d.lastMoundKey = moundKey;
      var nx = wn3d.moundNx, nz = wn3d.moundNz;
      var pos = wn3d.moundPos;
      var x0 = -2.08, x1 = 2.68, z0 = -1.21, z1 = 1.21;
      for (var iz = 0; iz <= nz; iz++) {
        var z = lerp(z0, z1, iz / nz);
        for (var ix = 0; ix <= nx; ix++) {
          var x = lerp(x0, x1, ix / nx);
          var idx = iz * (nx + 1) + ix;
          pos.setY(idx, makeWindMoundHeight(x, z, ws.erosion, ws.cover));
        }
      }
      wn3d.skirts.forEach(function (sk) {
        for (var k = 0; k < sk.edgeIdxList.length; k++) {
          var topIdx = sk.edgeIdxList[k];
          pos.setY(sk.baseStart + k * 2, pos.getY(topIdx));
        }
      });
      pos.needsUpdate = true;
      wn3d.moundGeo.computeVertexNormals();
    }

    // Update 3D grass tufts (anchor to mound & bend gracefully in wind!)
    var bendBase = ws.fanOn ? (ws.speed === 'strong' ? -0.58 : -0.34) : 0;
    wn3d.grassTufts.forEach(function (gt) {
      gt.group.visible = isGrass;
      if (!isGrass) return;
      var gy = makeWindMoundHeight(gt.x, gt.z, ws.erosion, 'grass');
      gt.group.position.y = gy - 0.025;
      var flutter = ws.fanOn ? Math.sin(ws.windTime * 7.5 + gt.phase) * 0.14 : Math.sin(idleTime * 1.5 + gt.phase) * 0.02;
      gt.group.rotation.z = bendBase + flutter;
    });

    // Wind streamlines
    wn3d.streamlines.forEach(function (sl) {
      sl.mesh.visible = ws.fanOn;
      if (!ws.fanOn) return;
      var wave = 0.5 + 0.5 * Math.sin(ws.windTime * 5.2 - sl.phase);
      sl.mat.opacity = 0.14 + 0.34 * wave;
    });

    // Drifting golden sand grains
    wn3d.sandParticles.forEach(function (sp) {
      var active = ws.fanOn && (!isGrass || sp.dustOnly);
      sp.mesh.visible = active;
      if (!active) return;
      sp.t = (sp.t + dt * sp.speed * spCfg.streamSpeed * 0.55) % 1;
      var px = lerp(sp.startX, sp.endX, sp.t);
      var groundY = makeWindMoundHeight(px, sp.z, ws.erosion, ws.cover);
      var arcY = Math.sin(sp.t * Math.PI) * sp.lift * (ws.speed === 'strong' ? 1.2 : 0.85);
      sp.mesh.position.set(px, groundY + 0.03 + arcY, sp.z);
      var sc = isGrass ? 0.55 : (0.75 + 0.45 * Math.sin(sp.t * Math.PI));
      sp.mesh.scale.setScalar(sc);
    });
  }

  /* ───────────────────────── Camera, Resize & Shared 3D Init ───────────────────────── */
  function updateCamera(alpha) {
    if (!camera) return;
    cam.theta  = lerp(cam.theta,  cam.tTheta,  alpha);
    cam.phi    = lerp(cam.phi,    cam.tPhi,    alpha);
    cam.radius = lerp(cam.radius, cam.tRadius, alpha);
    cam.ty     = lerp(cam.ty,     cam.tTy,     alpha);

    targetVec.set(0, cam.ty, 0);
    var sinP = Math.sin(cam.phi);
    camera.position.set(
      cam.radius * sinP * Math.sin(cam.theta),
      cam.ty + cam.radius * Math.cos(cam.phi),
      cam.radius * sinP * Math.cos(cam.theta)
    );
    camera.lookAt(targetVec);
  }

  function resetCamera() {
    var d = TAB_CAMS[activeTab] || TAB_CAMS.weathering;
    cam.tTheta = d.theta;
    cam.tPhi = d.phi;
    cam.tRadius = d.radius;
    cam.tTy = d.ty;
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

  function reparentStage(tabKey) {
    if (!canvas3d) return;
    var stage = LAB.$('stage-' + tabKey);
    if (!stage) return;
    if (canvas3d.parentNode !== stage) {
      stage.insertBefore(canvas3d, stage.firstChild);
      if (chipEl) stage.appendChild(chipEl);
      if (toolsEl) stage.appendChild(toolsEl);
    }
    weatheringGroup.visible = (tabKey === 'weathering');
    streamGroup.visible     = (tabKey === 'stream');
    windGroup.visible       = (tabKey === 'wind');
    resetCamera();
    resize3D();
    updateStageChip();
  }

  function updateStageChip() {
    if (!chipEl) return;
    if (activeTab === 'weathering') {
      var ag = AGENTS[state.weathering.agent];
      chipEl.textContent = ag.short + ' · ' + Math.round(state.weathering.years) + ' years';
    } else if (activeTab === 'stream') {
      var ss = state.stream;
      chipEl.textContent = FLOW_CFG[ss.flow].label + ' flow · ' + SLOPE_CFG[ss.slope].label;
    } else {
      var wn = state.wind;
      chipEl.textContent = (wn.cover === 'grass' ? 'Grass & Roots' : 'Bare Loose Soil') + ' · Fan ' + (wn.fanOn ? 'ON' : 'OFF');
    }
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
    scene.fog = new THREE.Fog(0xeaf0f7, 16, 32);

    camera = new THREE.PerspectiveCamera(38, 1.35, 0.5, 60);

    // Bright studio lighting rig
    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 0.94));

    var keyLight = new THREE.DirectionalLight(0xfffaf2, 1.06);
    keyLight.position.set(4.6, 9.4, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xdbeafe, 0.48);
    fillLight.position.set(-5.8, 5.2, 4.2);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xffffff, 0.32);
    rimLight.position.set(0, 6.0, -5.5);
    scene.add(rimLight);

    // Load Nano Banana PBR textures with immediate procedural fallbacks
    textures.wood    = loadTexturePair('textures/wood-albedo.jpg',    makeFallbackWood,    1, 1);
    textures.soil    = loadTexturePair('textures/soil-albedo.jpg',    makeFallbackSoil,    2, 2);
    textures.grass   = loadTexturePair('textures/grass-albedo.jpg',   makeFallbackGrass,   2, 2);
    textures.ceramic = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    textures.wall    = loadTexturePair('textures/wall-albedo.jpg',    makeFallbackWall,    4, 2);
    textures.rock    = loadTexturePair('textures/rock-albedo.jpg',    makeFallbackRock,    2, 2);

    // Build shared minimal studio backdrop & Class 6/7 wooden lab bench
    scene.add(buildStudioBackdrop(textures.wall));
    scene.add(buildWoodenTable(textures.wood));

    // Build all 3 tabletop scientific trays
    weatheringGroup = buildWeatheringApparatus();
    streamGroup     = buildStreamTableApparatus();
    windGroup       = buildWindTunnelApparatus();
    scene.add(weatheringGroup);
    scene.add(streamGroup);
    scene.add(windGroup);

    // Orbit drag + pinch zoom + scroll wheel
    canvas3d.style.cursor = 'grab';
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
      lastPtr.x = ev.clientX;
      lastPtr.y = ev.clientY;
      pointerMode = 'orbit';
      canvas3d.style.cursor = 'grabbing';
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (activePointers[ev.pointerId]) {
        activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      }
      var ids = Object.keys(activePointers);
      if (pointerMode === 'pinch' && ids.length === 2) {
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        var d = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (pinchDist0 > 0) {
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 4.6, 13.8);
          pinchDist0 = d;
        }
        return;
      }
      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX;
        lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.35, 1.35);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0068,  0.34, 1.42);
      }
    });

    function endPtr(ev) {
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) {
        pointerMode = null;
        canvas3d.style.cursor = 'grab';
      }
    }
    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 4.6, 13.8);
    }, { passive: false });

    LAB.$('btn-reset-view').addEventListener('click', resetCamera);

    if (window.ResizeObserver) new ResizeObserver(resize3D).observe(canvas3d);
    else window.addEventListener('resize', resize3D);
    resize3D();
    updateCamera(1);
  }

  function step3D(dt) {
    if (!initialized3D || !renderer) return;
    idleTime += dt;
    if (activeTab === 'weathering') updateWeatheringScene(dt);
    else if (activeTab === 'stream') updateStreamGeometry(dt);
    else if (activeTab === 'wind') updateWindScene(dt);

    updateCamera(Math.min(1, dt * 10));
    renderer.render(scene, camera);
  }

  /* ───────────────────────── UI Updates & Logging (Tab 1) ───────────────────────── */
  function logWeatheringAgent(agentKey, silentIfZero) {
    var ws = state.weathering;
    if (silentIfZero && ws.years < 100) return;
    var ag = AGENTS[agentKey];
    var yr = Math.round(ws.years);
    ws.logged[agentKey] = {
      name: ag.short,
      type: ag.changeType.indexOf('Chemical') !== -1 ? 'Chemical' : 'Physical',
      years: yr,
      effect: yr < 100 ? 'Run further to observe' : ag.effectSummary
    };
    renderWeatheringTable();
    updateWeatheringUI();
  }

  function renderWeatheringTable() {
    var box = LAB.$('w-compare-table');
    var keys = Object.keys(state.weathering.logged);
    if (!keys.length) {
      box.innerHTML = '<span class="sub">Run or click <b>Compare agents</b> to log each weathering agent over 1,000 years.</span>';
      return;
    }
    var rows = keys.map(function (k) {
      var r = state.weathering.logged[k];
      return '<tr><td><b>' + r.name + '</b></td><td>' + r.type + '</td><td>' + r.years + ' yr</td></tr>';
    }).join('');
    box.innerHTML = '<table><thead><tr><th>Agent</th><th>Change</th><th>Time</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function updateWeatheringUI() {
    var ws = state.weathering;
    var ag = AGENTS[ws.agent];
    var pct = Math.round((ws.years / 1000) * 100);

    LAB.$('w-cur-agent').textContent = ag.name;
    var ct = LAB.$('w-change-type');
    ct.textContent = ag.changeType;
    ct.className = ag.changeCls;

    var stageLabel = pct === 0 ? 'Intact (0%)' : pct < 35 ? 'Early cracks (' + pct + '%)' : pct < 80 ? 'Active breakdown (' + pct + '%)' : 'Heavily weathered (' + pct + '%)';
    LAB.$('w-progress').textContent = stageLabel;

    var debrisTxt = 'Unweathered rock';
    if (pct > 5) {
      if (ws.agent === 'freeze') debrisTxt = Math.round(pct * 0.16) + ' jagged talus fragments';
      else if (ws.agent === 'roots') debrisTxt = 'Wide root fissure + ' + Math.round(pct * 0.14) + ' chips';
      else debrisTxt = Math.round(pct * 0.38) + '% limestone dissolved + crust';
    }
    LAB.$('w-debris').textContent = debrisTxt;

    var runBtn = LAB.$('w-run');
    if (ws.running) runBtn.textContent = 'Pause weathering';
    else if (ws.years >= 1000) runBtn.textContent = 'Replay weathering';
    else if (ws.years > 0) runBtn.textContent = 'Resume weathering';
    else runBtn.textContent = 'Run weathering';

    LAB.$('w-explain').innerHTML = pct < 8 ? ag.explainStart : ag.explainActive;

    var loggedCount = Object.keys(ws.logged).length;
    var step = loggedCount >= 2 ? 3 : (ws.years >= 250 ? 2 : (ws.years > 0 ? 1 : 0));
    LAB.steps('w-steps', step);
    updateStageChip();
  }

  /* ───────────────────────── UI Updates & Logging (Tab 2) ───────────────────────── */
  function getStreamMetrics() {
    var ss = state.stream;
    var fCfg = FLOW_CFG[ss.flow];
    var slCfg = SLOPE_CFG[ss.slope];
    var intensity = fCfg.depthMul * slCfg.depthMul;
    var depthCm = +(ss.erosion * 5.4 * intensity).toFixed(1);
    var sedG = Math.round(ss.erosion * 260 * intensity);
    var deltaLabel = 'None yet';
    if (sedG >= 240) deltaLabel = 'Large sediment fan';
    else if (sedG >= 120) deltaLabel = 'Medium delta fan';
    else if (sedG >= 25) deltaLabel = 'Small delta fan';
    var rateLabel = intensity >= 1.25 ? 'Rapid erosion' : intensity >= 0.8 ? 'Moderate erosion' : 'Slow erosion';
    return { depthCm: depthCm, sedG: sedG, deltaLabel: deltaLabel, rateLabel: rateLabel, intensity: intensity };
  }

  function logStreamTrial(auto) {
    var ss = state.stream;
    if (auto && ss.erosion < 0.2) return;
    var m = getStreamMetrics();
    var entry = {
      flow: FLOW_CFG[ss.flow].label,
      slope: SLOPE_CFG[ss.slope].deg + '°',
      depth: m.depthCm.toFixed(1) + ' cm',
      sed: m.sedG + ' g'
    };
    // Avoid exact duplicate of top row
    var prev = ss.log[0];
    if (prev && prev.flow === entry.flow && prev.slope === entry.slope && prev.sed === entry.sed) return;
    ss.log.unshift(entry);
    if (ss.log.length > 5) ss.log.pop();
    renderStreamTable();
  }

  function renderStreamTable() {
    var box = LAB.$('s-table');
    if (!state.stream.log.length) {
      box.innerHTML = '<span class="sub">Run a water stream trial and click <b>Record trial</b> to compare flow rates and slope angles.</span>';
      return;
    }
    var rows = state.stream.log.map(function (r) {
      return '<tr><td>' + r.flow + '</td><td>' + r.slope + '</td><td>' + r.depth + '</td><td>' + r.sed + '</td></tr>';
    }).join('');
    box.innerHTML = '<table><thead><tr><th>Flow</th><th>Slope</th><th>Depth</th><th>Sediment</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function updateStreamUI() {
    var ss = state.stream;
    var m = getStreamMetrics();

    LAB.$('s-depth').textContent = m.depthCm.toFixed(1) + ' cm';
    LAB.$('s-sediment').textContent = m.sedG + ' g';
    var rateEl = LAB.$('s-rate');
    rateEl.textContent = m.rateLabel;
    rateEl.className = m.intensity >= 1.25 ? 'pos' : m.intensity < 0.8 ? 'neg' : '';
    LAB.$('s-delta').textContent = m.deltaLabel;

    var runBtn = LAB.$('s-run');
    if (ss.running) runBtn.textContent = 'Pause water stream';
    else if (ss.erosion >= 1) runBtn.textContent = 'Reset & replay stream';
    else if (ss.erosion > 0) runBtn.textContent = 'Resume water stream';
    else runBtn.textContent = 'Run water stream';

    if (ss.erosion < 0.05) {
      LAB.$('s-explain').innerHTML = 'Flowing water picks up loose soil grains and rolls pebbles downhill — this transport of broken rock and soil is called <b>erosion</b>. Faster flow and steeper slopes carry more sediment.';
    } else if (m.intensity >= 1.25) {
      LAB.$('s-explain').innerHTML = 'A <b>steep slope</b> or <b>fast flood</b> gives water high energy, carving a deep winding channel and washing pebbles rapidly downhill to deposit a wide <b>sediment delta</b> in the catch basin!';
    } else {
      LAB.$('s-explain').innerHTML = 'As flowing water slows down entering the flat catch basin, it drops its load of sand and silt in a fan-shaped <b>delta</b> — showing both <b>erosion</b> (removal) and <b>deposition</b> (settling).';
    }

    var step = ss.log.length > 0 ? 3 : (ss.erosion >= 0.45 ? 2 : (ss.erosion > 0 ? 1 : 0));
    LAB.steps('s-steps', step);
    updateStageChip();
  }

  /* ───────────────────────── UI Updates & Logging (Tab 3) ───────────────────────── */
  function getWindMetrics() {
    var wn = state.wind;
    var isGrass = wn.cover === 'grass';
    var speedFactor = wn.speed === 'strong' ? 1.0 : 0.65;
    var lossFrac = wn.erosion * (isGrass ? 0.065 : 0.56) * speedFactor;
    var heightPct = Math.round((1 - lossFrac) * 100);
    var lostGrams = Math.round(wn.erosion * (isGrass ? 24 : 340) * speedFactor);
    var verdict = 'Fan off — ready';
    var verdictCls = '';
    if (wn.erosion > 0.08) {
      if (isGrass) { verdict = 'Protected by roots!'; verdictCls = 'neg'; }
      else { verdict = 'Heavy topsoil erosion'; verdictCls = 'pos'; }
    }
    return { heightPct: heightPct, lostGrams: lostGrams, verdict: verdict, verdictCls: verdictCls };
  }

  function logWindTrial(auto) {
    var wn = state.wind;
    if (auto && wn.erosion < 0.2) return;
    var m = getWindMetrics();
    var entry = {
      cover: wn.cover === 'grass' ? 'Grass & roots' : 'Bare soil',
      wind: wn.speed === 'strong' ? 'Strong' : 'Breeze',
      kept: m.heightPct + '%',
      lost: m.lostGrams + ' g'
    };
    var prev = wn.log[0];
    if (prev && prev.cover === entry.cover && prev.wind === entry.wind && prev.lost === entry.lost) return;
    wn.log.unshift(entry);
    if (wn.log.length > 5) wn.log.pop();
    renderWindTable();
  }

  function renderWindTable() {
    var box = LAB.$('wn-table');
    if (!state.wind.log.length) {
      box.innerHTML = '<span class="sub">Test both <b>Bare loose soil</b> and <b>Grass &amp; plant roots</b> to compare wind erosion.</span>';
      return;
    }
    var rows = state.wind.log.map(function (r) {
      return '<tr><td><b>' + r.cover + '</b></td><td>' + r.wind + '</td><td>' + r.kept + '</td><td>' + r.lost + '</td></tr>';
    }).join('');
    box.innerHTML = '<table><thead><tr><th>Cover</th><th>Wind</th><th>Kept</th><th>Lost</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function updateWindUI() {
    var wn = state.wind;
    var isGrass = wn.cover === 'grass';
    var m = getWindMetrics();

    LAB.$('wn-cur-cover').textContent = isGrass ? 'Grass & plant roots' : 'Bare loose soil';
    LAB.$('wn-height').textContent = m.heightPct + '%';
    var lossEl = LAB.$('wn-loss');
    lossEl.textContent = m.lostGrams + ' g';
    lossEl.className = (!isGrass && m.lostGrams > 60) ? 'pos' : '';

    var verdEl = LAB.$('wn-verdict');
    verdEl.textContent = m.verdict;
    verdEl.className = m.verdictCls;

    var fanBtn = LAB.$('wn-fan');
    if (wn.fanOn) fanBtn.textContent = 'Turn off wind fan';
    else if (wn.erosion >= 1) fanBtn.textContent = 'Reset & turn on fan';
    else fanBtn.textContent = 'Turn on wind fan';

    if (isGrass) {
      LAB.$('wn-explain').innerHTML = 'Look through the clear front wall: tangled <b>plant roots</b> bind loose soil particles together, while grass blades slow the wind at the surface — preventing <b>wind erosion</b>!';
    } else {
      LAB.$('wn-explain').innerHTML = 'Without plant cover, <b>bare loose soil</b> is easily lifted by moving air. Strong winds flatten the mound and blow fertile topsoil downwind into drifts.';
    }

    var testedCovers = {};
    wn.log.forEach(function (r) { testedCovers[r.cover] = true; });
    var step = (testedCovers['Bare soil'] && testedCovers['Grass & roots']) ? 3 : (wn.erosion >= 0.35 ? 2 : (wn.fanOn || wn.erosion > 0 ? 1 : 0));
    LAB.steps('wn-steps', step);
    updateStageChip();
  }

  /* ───────────────────────── Register All 3 Activities with LAB Kit ───────────────────────── */
  LAB.register('weathering', {
    init: function () {
      init3DOnce();

      LAB.seg('w-agent', function (v) {
        state.weathering.agent = v;
        state.weathering.running = false;
        state.weathering.years = 0;
        if (state.weathering.setTimeSlider) state.weathering.setTimeSlider(0);
        updateWeatheringScene(0);
        updateWeatheringUI();
      });

      state.weathering.setTimeSlider = LAB.range('w-time', function (v) {
        return v.toLocaleString ? v.toLocaleString() + ' years' : v + ' years';
      }, function (v) {
        state.weathering.years = v;
        if (v >= 1000 && state.weathering.running) state.weathering.running = false;
        updateWeatheringScene(0);
        updateWeatheringUI();
      });

      LAB.$('w-run').addEventListener('click', function () {
        var ws = state.weathering;
        if (ws.years >= 1000) {
          ws.years = 0;
          if (ws.setTimeSlider) ws.setTimeSlider(0);
        }
        ws.running = !ws.running;
        updateWeatheringUI();
      });

      LAB.$('w-reset').addEventListener('click', function () {
        var ws = state.weathering;
        ws.running = false;
        ws.years = 0;
        if (ws.setTimeSlider) ws.setTimeSlider(0);
        updateWeatheringScene(0);
        updateWeatheringUI();
      });

      LAB.$('w-log-btn').addEventListener('click', function () {
        logWeatheringAgent(state.weathering.agent, false);
      });

      renderWeatheringTable();
      updateWeatheringScene(0);
      updateWeatheringUI();
    },
    show: function () {
      activeTab = 'weathering';
      reparentStage('weathering');
      updateWeatheringUI();
    },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('stream', {
    init: function () {
      init3DOnce();

      LAB.seg('s-flow', function (v) {
        state.stream.flow = v;
        updateStreamUI();
      });

      LAB.seg('s-slope', function (v) {
        state.stream.slope = v;
        updateStreamUI();
      });

      function resetStreamTray() {
        state.stream.running = false;
        state.stream.erosion = 0;
        s3d.pebbles.forEach(function (pb) { pb.uCur = pb.uStart; });
        updateStreamGeometry(0);
        updateStreamUI();
      }

      LAB.$('s-run').addEventListener('click', function () {
        if (state.stream.erosion >= 1) {
          resetStreamTray();
          state.stream.running = true;
        } else {
          state.stream.running = !state.stream.running;
        }
        updateStreamUI();
      });

      LAB.$('s-reset').addEventListener('click', resetStreamTray);

      LAB.$('s-log-btn').addEventListener('click', function () {
        logStreamTrial(false);
        updateStreamUI();
      });

      renderStreamTable();
      updateStreamGeometry(0);
      updateStreamUI();
    },
    show: function () {
      activeTab = 'stream';
      reparentStage('stream');
      updateStreamUI();
    },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('wind', {
    init: function () {
      init3DOnce();

      function resetWindMound() {
        state.wind.fanOn = false;
        state.wind.erosion = 0;
        updateWindScene(0);
        updateWindUI();
      }

      LAB.seg('wn-cover', function (v) {
        state.wind.cover = v;
        state.wind.fanOn = false;
        state.wind.erosion = 0;
        updateWindScene(0);
        updateWindUI();
      });

      LAB.seg('wn-speed', function (v) {
        state.wind.speed = v;
        updateWindUI();
      });

      LAB.$('wn-fan').addEventListener('click', function () {
        if (state.wind.erosion >= 1) {
          state.wind.erosion = 0;
          state.wind.fanOn = true;
        } else {
          state.wind.fanOn = !state.wind.fanOn;
        }
        updateWindUI();
      });

      LAB.$('wn-reset').addEventListener('click', resetWindMound);

      LAB.$('wn-log-btn').addEventListener('click', function () {
        logWindTrial(false);
        updateWindUI();
      });

      renderWindTable();
      updateWindScene(0);
      updateWindUI();
    },
    show: function () {
      activeTab = 'wind';
      reparentStage('wind');
      updateWindUI();
    },
    frame: function (dt) { step3D(dt); }
  });
})();
