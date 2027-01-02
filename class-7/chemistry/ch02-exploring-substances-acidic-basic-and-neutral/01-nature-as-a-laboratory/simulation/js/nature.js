/* Ch 2 Topic 1: Nature as a Laboratory — 3 Chemistry Experiments on a 3D Workbench
 * Three top tabs sharing one offline Three.js WebGL renderer:
 *   Tab 1 (acids):  Experiment 1 — Discovering Natural Acids (Extract Juice -> China Rose / Litmus -> Classify)
 *   Tab 2 (bases):  Experiment 2 — Finding Natural Bases (Wood Ash / Lime Water / Baking Soda -> China Rose / Turmeric / Litmus -> Classify)
 *   Tab 3 (water):  Experiment 3 — Testing Natural Water (Rainwater / Pond Water / Pure / Polluted Rain -> Universal pH / Litmus -> Compare & Classify)
 */
(function () {
  var activeTab = 'acids'; // 'acids' | 'bases' | 'water'

  /* ───────────────────────── Pedagogical Data ───────────────────────── */
  var ACID_SAMPLES = {
    lemon: {
      name: 'Lemon',
      plaqueTitle: 'LEMON',
      plaqueSub: 'GARDEN FRUIT',
      nature: 'acidic',
      acidName: 'Citric acid',
      juiceHex: '#f5e67a',
      juiceColor: 0xf5e67a,
      roseHex: '#d81b60',
      roseLabel: 'Dark pink / Magenta',
      litmusBlueHex: '#d92648',
      litmusRedHex: '#d92648',
      litmusLabel: 'Blue → Red (Red stays Red)',
      noteExtract: 'Fresh yellow <b>lemon juice</b> has been extracted into the beaker. Now add <b>China rose extract</b> or test with <b>Litmus</b> to check its chemical nature!',
      noteRose: '<b>China rose extract</b> turns from light pink to vivid <b>dark pink (magenta)</b>! That confirms <b>lemon juice</b> (containing citric acid) is <b>acidic</b>.',
      noteLitmus: '<b>Blue litmus turns Red</b> while red litmus stays red! This proves <b>lemon juice</b> (citric acid) is <b>acidic</b>.'
    },
    orange: {
      name: 'Orange',
      plaqueTitle: 'ORANGE',
      plaqueSub: 'GARDEN FRUIT',
      nature: 'acidic',
      acidName: 'Citric acid',
      juiceHex: '#f9a32c',
      juiceColor: 0xf9a32c,
      roseHex: '#d81b60',
      roseLabel: 'Dark pink / Magenta',
      litmusBlueHex: '#d92648',
      litmusRedHex: '#d92648',
      litmusLabel: 'Blue → Red (Red stays Red)',
      noteExtract: 'Fresh <b>orange juice</b> has been squeezed into the beaker. Add an indicator to see how it reacts!',
      noteRose: '<b>China rose extract</b> turns <b>dark pink (magenta)</b> in orange juice, proving that citrus <b>oranges</b> contain natural acid (citric acid) and are <b>acidic</b>.',
      noteLitmus: '<b>Blue litmus turns Red</b> while red litmus stays red — confirming <b>orange juice</b> is <b>acidic</b>.'
    },
    tamarind: {
      name: 'Tamarind',
      plaqueTitle: 'TAMARIND',
      plaqueSub: 'GARDEN PODS',
      nature: 'acidic',
      acidName: 'Tartaric acid',
      juiceHex: '#a3642e',
      juiceColor: 0xa3642e,
      roseHex: '#be185d',
      roseLabel: 'Deep magenta-pink',
      litmusBlueHex: '#d92648',
      litmusRedHex: '#d92648',
      litmusLabel: 'Blue → Red (Red stays Red)',
      noteExtract: 'Tangy <b>tamarind pulp extract</b> has been prepared in the beaker. Now add <b>China rose</b> or test on <b>Litmus</b>!',
      noteRose: '<b>China rose extract</b> turns <b>deep magenta-pink</b>! <b>Tamarind</b> is rich in natural <b>tartaric acid</b> and is strongly <b>acidic</b>.',
      noteLitmus: '<b>Blue litmus turns Red</b> while red litmus stays red — proving <b>tamarind extract</b> (tartaric acid) is <b>acidic</b>.'
    },
    water: {
      name: 'Plain water',
      plaqueTitle: 'PLAIN WATER',
      plaqueSub: 'CONTROL SAMPLE',
      nature: 'neutral',
      acidName: 'None (Control)',
      juiceHex: '#cbe8fb',
      juiceColor: 0xcbe8fb,
      roseHex: '#f1a8c4',
      roseLabel: 'Unchanged (Light pink)',
      litmusBlueHex: '#2474d6',
      litmusRedHex: '#d92648',
      litmusLabel: 'No colour change',
      noteExtract: 'Clean <b>plain water</b> is poured into the beaker as a scientific control. Add indicator to compare it against the fruit juices!',
      noteRose: '<b>China rose extract</b> stays <b>light pink</b> with no colour shift — showing <b>plain water</b> is <b>neutral</b> (neither acidic nor basic).',
      noteLitmus: 'Neither blue nor red litmus changes colour — proving <b>plain water</b> is <b>neutral</b>.'
    }
  };

  var BASE_SAMPLES = {
    ash: {
      name: 'Wood ash extract',
      plaqueTitle: 'WOOD ASH',
      plaqueSub: 'COLLECTED POWDER',
      source: 'Burnt wood & soil hearth',
      nature: 'basic',
      liqHex: '#d4dae0',
      liqColor: 0xd4dae0,
      roseHex: '#1e9c58',
      roseLabel: 'Emerald Green!',
      turmericHex: '#a62c1e',
      turmericLabel: 'Turns Reddish-brown!',
      litmusBlueHex: '#2474d6',
      litmusRedHex: '#2474d6',
      litmusLabel: 'Red → Blue (Blue stays Blue)',
      noteRose: '<b>China rose extract</b> turns bright <b>emerald green</b>! Wood ash contains dissolved potassium carbonate (potash), making <b>wood ash extract</b> a natural <b>base</b>.',
      noteTurmeric: 'Yellow <b>turmeric paper</b> turns deep <b>reddish-brown</b>! This classic reaction proves <b>wood ash extract</b> is <b>basic</b>.',
      noteLitmus: '<b>Red litmus turns Blue</b> while blue litmus stays blue — confirming <b>wood ash extract</b> is <b>basic</b>.'
    },
    lime: {
      name: 'Lime water (Chuna)',
      plaqueTitle: 'LIME POWDER',
      plaqueSub: 'CHUNA (SOLID)',
      source: 'Limestone & alkaline soil',
      nature: 'basic',
      liqHex: '#e7f1f8',
      liqColor: 0xe7f1f8,
      roseHex: '#179450',
      roseLabel: 'Bright Green!',
      turmericHex: '#9e2618',
      turmericLabel: 'Turns Reddish-brown!',
      litmusBlueHex: '#2474d6',
      litmusRedHex: '#2474d6',
      litmusLabel: 'Red → Blue (Blue stays Blue)',
      noteRose: '<b>China rose extract</b> turns <b>bright green</b>! <b>Lime water</b> (calcium hydroxide) is a classic natural <b>basic</b> solution.',
      noteTurmeric: '<b>Turmeric paper</b> blooms rich <b>reddish-brown</b>, proving <b>lime water (chuna)</b> is <b>basic</b>.',
      noteLitmus: '<b>Red litmus turns Blue</b>! <b>Lime water</b> is clearly <b>basic</b>.'
    },
    soda: {
      name: 'Baking soda',
      plaqueTitle: 'BAKING SODA',
      plaqueSub: 'SOLID POWDER',
      source: 'Natural mineral soda',
      nature: 'basic',
      liqHex: '#ecf4fb',
      liqColor: 0xecf4fb,
      roseHex: '#22a661',
      roseLabel: 'Green!',
      turmericHex: '#b23523',
      turmericLabel: 'Turns Reddish-brown!',
      litmusBlueHex: '#2474d6',
      litmusRedHex: '#2474d6',
      litmusLabel: 'Red → Blue (Blue stays Blue)',
      noteRose: '<b>China rose extract</b> shifts to <b>green</b>! Dissolved <b>baking soda</b> (sodium hydrogen carbonate) is a mild <b>base</b>.',
      noteTurmeric: '<b>Turmeric paper</b> turns <b>reddish-brown</b>, confirming <b>baking soda solution</b> is <b>basic</b>.',
      noteLitmus: '<b>Red litmus turns Blue</b> — showing <b>baking soda solution</b> is <b>basic</b>.'
    },
    lemon: {
      name: 'Lemon juice (Ctrl)',
      plaqueTitle: 'LEMON',
      plaqueSub: 'CONTROL SAMPLE',
      source: 'Fruit garden (Acid control)',
      nature: 'acidic',
      liqHex: '#f5e67a',
      liqColor: 0xf5e67a,
      roseHex: '#d81b60',
      roseLabel: 'Dark pink / Magenta',
      turmericHex: '#eab308',
      turmericLabel: 'Stays Yellow (No change)',
      litmusBlueHex: '#d92648',
      litmusRedHex: '#d92648',
      litmusLabel: 'Blue → Red (Acidic)',
      noteRose: 'Notice the contrast! Unlike the bases that turned China rose green, <b>lemon juice</b> turns it <b>dark magenta-pink</b> because it is <b>acidic</b>.',
      noteTurmeric: '<b>Turmeric paper</b> stays <b>bright yellow</b> in acids — proving lemon juice is <b>not basic</b> (it is acidic).',
      noteLitmus: '<b>Blue litmus turns Red</b> while red litmus stays red — confirming this control sample is <b>acidic</b>, not basic.'
    }
  };
  var BASE_ORDER = ['ash', 'lime', 'soda', 'lemon'];

  var WATER_SAMPLES = {
    rain: {
      name: 'Fresh rainwater',
      plaqueTitle: 'RAINWATER',
      plaqueSub: 'WATER SAMPLE',
      ph: 'pH 5.6',
      phVal: 5.6,
      nature: 'acidic',
      jarHex: '#cce8fc',
      jarColor: 0xcce8fc,
      univHex: '#b8cf36',
      univLabel: 'Yellow-green (pH ~5.6)',
      litmusBlueHex: '#c85a74',
      litmusRedHex: '#d92648',
      litmusLabel: 'Blue → Faint pink-red',
      noteUniv: '<b>Fresh rainwater</b> turns universal indicator <b>yellow-green (pH 5.6)</b>! Falling rain naturally dissolves atmospheric carbon dioxide (CO₂) to form weak carbonic acid — making it <b>slightly acidic (pH &lt; 7)</b>.',
      noteLitmus: 'Blue litmus shifts slightly pinkish-red while red litmus stays red — showing <b>fresh rainwater</b> is <b>slightly acidic (pH ~5.6)</b>.'
    },
    pond: {
      name: 'Pond water',
      plaqueTitle: 'POND WATER',
      plaqueSub: 'WATER SAMPLE',
      ph: 'pH 8.0',
      phVal: 8.0,
      nature: 'basic',
      jarHex: '#a9d9c8',
      jarColor: 0xa9d9c8,
      univHex: '#1d9b8f',
      univLabel: 'Blue-green / Teal (pH ~8.0)',
      litmusBlueHex: '#2474d6',
      litmusRedHex: '#3f76c9',
      litmusLabel: 'Red → Light Blue',
      noteUniv: '<b>Pond water</b> turns universal indicator <b>blue-green / teal (pH 8.0)</b>! Dissolved soil minerals, bicarbonates, and aquatic algae using up CO₂ make natural pond water <b>slightly basic (pH &gt; 7)</b>.',
      noteLitmus: '<b>Red litmus turns light Blue</b> while blue litmus stays blue — confirming this <b>pond water</b> is <b>slightly basic (pH ~8.0)</b>.'
    },
    pure: {
      name: 'Pure water (Ref.)',
      plaqueTitle: 'PURE WATER',
      plaqueSub: 'REFERENCE SAMPLE',
      ph: 'pH 7.0',
      phVal: 7.0,
      nature: 'neutral',
      jarHex: '#d9f0fe',
      jarColor: 0xd9f0fe,
      univHex: '#2da653',
      univLabel: 'Pure Green (pH 7.0)',
      litmusBlueHex: '#2474d6',
      litmusRedHex: '#d92648',
      litmusLabel: 'Both unchanged',
      noteUniv: '<b>Pure distilled water</b> turns universal indicator <b>pure green (pH 7.0)</b>! With no dissolved gases or minerals, pure water is strictly <b>neutral (pH = 7)</b>.',
      noteLitmus: 'Neither blue nor red litmus changes colour — proving <b>pure water</b> is <b>neutral (pH 7.0)</b>.'
    },
    acidrain: {
      name: 'Polluted rain',
      plaqueTitle: 'POLLUTED RAIN',
      plaqueSub: 'WATER SAMPLE',
      ph: 'pH 4.2',
      phVal: 4.2,
      nature: 'acidic',
      jarHex: '#cadbe8',
      jarColor: 0xcadbe8,
      univHex: '#f07a24',
      univLabel: 'Orange (pH ~4.2)',
      litmusBlueHex: '#d92648',
      litmusRedHex: '#d92648',
      litmusLabel: 'Blue → Bright Red',
      noteUniv: '<b>Polluted rainwater (acid rain)</b> turns universal indicator bright <b>orange (pH 4.2)</b>! Air pollutants like SO₂ and NO₂ dissolve in rain to make it strongly <b>acidic (pH &lt; 7)</b>, which harms soil and pond life.',
      noteLitmus: '<b>Blue litmus turns bright Red</b>! Dissolved air pollutants make polluted rainwater clearly <b>acidic (pH ~4.2)</b>.'
    }
  };
  var WATER_ORDER = ['rain', 'pond', 'pure', 'acidrain'];

  /* ───────────────────────── Bench Constants ───────────────────────── */
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;
  var PLATE_TOP_Y = 0.14;
  var DROPPER_REST_Y = 2.92;
  var DROPPER_CLEAR_Y = 3.25;
  var DROPPER_DIP_Y = 1.56;
  var DROPPER_TIP_OFFSET = 1.03;

  var LAB_DEFAULT_CAM = { theta: 0.12, phi: 1.08, radius: 9.8, tx: 0, ty: 1.46, tz: 0 };

  /* ───────────────────────── Per-Tab Logical State ───────────────────────── */
  var acState = {
    sample: 'lemon',
    ind: 'rose', // 'rose' | 'litmus'
    extracted: false,
    tested: false,
    classified: false,
    roseMix: 0,
    mixBlue: 0,
    mixRed: 0,
    log: {}
  };

  var bsState = {
    sample: 'ash',
    ind: 'rose', // 'rose' | 'turmeric' | 'litmus'
    tested: false,
    classified: false,
    roseMix: 0,
    mixTurmeric: 0,
    mixBlue: 0,
    mixRed: 0,
    log: {}
  };

  var wtState = {
    sample: 'rain',
    ind: 'universal', // 'universal' | 'litmus'
    tested: false,
    classified: false,
    mixUniv: 0,
    mixBlue: 0,
    mixRed: 0,
    log: {}
  };

  /* ───────────────────────── Shared 3D Engine References ───────────────────────── */
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var labRoomGroup, acidsGroup, basesGroup, waterGroup;
  var skyBgLab = new THREE.Color(0xeaf0f7);

  // Tab 1 (Acids) 3D refs
  var acFruitHolders = {}, acPressPlunger, acPressPoolMesh, acPressPoolMat, acWaterChamberMesh;
  var acJuiceStreamMesh, acJuiceStreamMat, acSamplePlaque;
  var acBeakerLiqCanvas, acBeakerLiqTex, acBeakerMenCanvas, acBeakerMenTex, acBeakerLiqGroup;
  var acRoseBowlGroup, acLitmusPlateGroup;
  var acBlueCanvas, acBlueTex, acRedCanvas, acRedTex;
  var acDropper;

  // Tab 2 (Bases) 3D refs
  var bsRawHolders = {}, bsRawPlaque;
  var bsBeakerLiqCanvas, bsBeakerLiqTex, bsBeakerMenCanvas, bsBeakerMenTex;
  var bsRoseFlaskGroup, bsTurmericPlateGroup, bsLitmusPlateGroup;
  var bsTurmCanvas, bsTurmTex, bsBlueCanvas, bsBlueTex, bsRedCanvas, bsRedTex;
  var bsDropper;

  // Tab 3 (Water) 3D refs
  var wtJarLiqMat, wtJarMenMat, wtAlgaeSpecs, wtSamplePlaque;
  var wtUnivPlateGroup, wtLitmusPlateGroup, wtPhChartGroup;
  var wtUnivCanvas, wtUnivTex, wtBlueCanvas, wtBlueTex, wtRedCanvas, wtRedTex;
  var wtDropper;

  // Shared texture/droplet assets
  var paperImg = null;
  var sharedDropGeo = null;
  var activeDrops = [];
  var hoveredTarget = null;
  var clockTime = 0;

  // Per-tab animation state machines
  var acAnim = { phase: 'idle', t: 0, dx: -0.30, dy: DROPPER_REST_Y, fx: 0, tx: 0, fy: 0, ty: 0, squeeze: 0, fired: 0 };
  var bsAnim = { phase: 'idle', t: 0, dx: -0.50, dy: DROPPER_REST_Y, fx: 0, tx: 0, fy: 0, ty: 0, squeeze: 0, fired: 0 };
  var wtAnim = { phase: 'idle', t: 0, dx: 1.70,  dy: DROPPER_REST_Y, fx: 0, tx: 0, fy: 0, ty: 0, squeeze: 0, fired: 0 };

  // Orbit camera state
  var targetVec = new THREE.Vector3();
  var cam = {
    theta: LAB_DEFAULT_CAM.theta, phi: LAB_DEFAULT_CAM.phi, radius: LAB_DEFAULT_CAM.radius,
    tx: LAB_DEFAULT_CAM.tx, ty: LAB_DEFAULT_CAM.ty, tz: LAB_DEFAULT_CAM.tz,
    tTheta: LAB_DEFAULT_CAM.theta, tPhi: LAB_DEFAULT_CAM.phi, tRadius: LAB_DEFAULT_CAM.radius,
    tTx: LAB_DEFAULT_CAM.tx, tTy: LAB_DEFAULT_CAM.ty, tTz: LAB_DEFAULT_CAM.tz
  };

  // Pointer & raycaster
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null;
  var downTarget = null;
  var downPos = { x: 0, y: 0 };
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;

  /* ───────────────────────── Helpers ───────────────────────── */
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

  function lerpHex(hexA, hexB, u) {
    u = LAB.clamp(u, 0, 1);
    var a = hexToRgb(hexA), b = hexToRgb(hexB);
    var r = Math.round(a.r + (b.r - a.r) * u);
    var g = Math.round(a.g + (b.g - a.g) * u);
    var bl = Math.round(a.b + (b.b - a.b) * u);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  function rgbaStr(rgb, a) {
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + LAB.clamp(a, 0, 1).toFixed(3) + ')';
  }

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
      bCtx.filter = 'grayscale(100%) contrast(140%)';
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
    var r = seeded(201);
    for (var i = 0; i < 240; i++) {
      ctx.fillStyle = r() > 0.45 ? 'rgba(46,22,8,0.10)' : 'rgba(196,142,92,0.08)';
      ctx.fillRect(0, r() * h, w, 1 + r() * 2.5);
    }
  }
  function makeFallbackCeramic(ctx, w, h) {
    ctx.fillStyle = '#f6f8fb';
    ctx.fillRect(0, 0, w, h);
  }
  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#eaf0f6';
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
    ctx.strokeStyle = 'rgba(148,163,184,0.24)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 510, 510);
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 12);
    return tex;
  }

  /* ───────────────────────── Smooth Gradient Painters (Paper Strips & Beaker Liquids) ───────────────────────── */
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
    }

    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    if (mixAmt > 0.01) {
      var u = 1 - Math.pow(1 - LAB.clamp(mixAmt, 0, 1), 3);
      var cx = w * 0.5, cy = h * 0.5;
      var rx = w * (0.09 + 0.27 * u);
      var ry = h * (0.18 + 0.30 * u);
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
    }

    if (labelTxt) {
      ctx.save();
      ctx.font = '800 22px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = baseHex === '#eab308' || baseHex === '#f3e7a4' ? 'rgba(60,42,8,0.68)' : 'rgba(255,255,255,0.78)';
      ctx.fillText(labelTxt, 18, h * 0.5);
      ctx.restore();
    }
    tex.needsUpdate = true;
  }

  function paintBeakerLiquid(sideCanvas, sideTex, menCanvas, menTex, baseHex, targetHex, mixAmt) {
    var u = LAB.clamp(mixAmt, 0, 1);
    var sCtx = sideCanvas.getContext('2d');
    var sw = sideCanvas.width, sh = sideCanvas.height;
    var g = sCtx.createLinearGradient(0, 0, 0, sh);
    if (u <= 0.01) {
      g.addColorStop(0, baseHex);
      g.addColorStop(1, baseHex);
    } else {
      var topCol = lerpHex(baseHex, targetHex, Math.min(1, u * 1.35));
      var midCol = lerpHex(baseHex, targetHex, Math.max(0, (u - 0.12) * 1.15));
      var botCol = lerpHex(baseHex, targetHex, Math.max(0, (u - 0.35) * 1.54));
      g.addColorStop(0.0, topCol);
      g.addColorStop(0.55, midCol);
      g.addColorStop(1.0, botCol);
    }
    sCtx.fillStyle = g;
    sCtx.fillRect(0, 0, sw, sh);
    sideTex.needsUpdate = true;

    var mCtx = menCanvas.getContext('2d');
    var mw = menCanvas.width, mh = menCanvas.height;
    mCtx.fillStyle = baseHex;
    mCtx.fillRect(0, 0, mw, mh);
    if (u > 0.01) {
      var rgb = hexToRgb(targetHex);
      var rad = mw * (0.14 + 0.42 * Math.min(1, u * 1.35));
      var mg = mCtx.createRadialGradient(mw * 0.5, mh * 0.5, 0, mw * 0.5, mh * 0.5, rad);
      mg.addColorStop(0.0, rgbaStr(rgb, Math.min(1, u * 1.3)));
      mg.addColorStop(0.65, rgbaStr(rgb, Math.min(0.95, u * 1.1)));
      mg.addColorStop(1.0, rgbaStr(rgb, u > 0.85 ? (u - 0.85) * 6.6 : 0));
      mCtx.fillStyle = mg;
      mCtx.fillRect(0, 0, mw, mh);
    }
    menTex.needsUpdate = true;
  }

  /* ───────────────────────── Reusable 3D Apparatus Builders ───────────────────────── */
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
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    var rimH = 0.04, rimT = 0.09;
    [
      { rw: w, rd: rimT, x: 0, z: d / 2 - rimT / 2 },
      { rw: w, rd: rimT, x: 0, z: -d / 2 + rimT / 2 },
      { rw: rimT, rd: d - rimT * 2, x: w / 2 - rimT / 2, z: 0 },
      { rw: rimT, rd: d - rimT * 2, x: -w / 2 + rimT / 2, z: 0 }
    ].forEach(function (r) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(r.rw, rimH, r.rd), mat);
      m.position.set(r.x, 0.12 + rimH / 2, r.z);
      m.castShadow = true; m.receiveShadow = true;
      g.add(m);
    });
    return g;
  }

  function buildClassicEyeDropper(clickType) {
    var root = new THREE.Group();

    // Classic laboratory glass eye dropper: ZERO text, black rubber squeeze bulb with 6 ridges, clear barrel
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
      color: 0xf4f9ff, roughness: 0.08, metalness: 0.14,
      transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide
    });
    var glassTube = new THREE.Mesh(new THREE.LatheGeometry(glassPts, 30), glassMat);
    glassTube.castShadow = true;
    glassTube.renderOrder = 3;
    root.add(glassTube);

    var edgeMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8, roughness: 0.18, metalness: 0.25, transparent: true, opacity: 0.55
    });
    var tipRim = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.006, 10, 20), edgeMat);
    tipRim.rotation.x = Math.PI / 2;
    tipRim.position.y = -1.03;
    root.add(tipRim);

    var liqMat = new THREE.MeshStandardMaterial({
      color: 0xf4a6c2, roughness: 0.14, metalness: 0.04, transparent: true, opacity: 0.84
    });
    var menMat = new THREE.MeshStandardMaterial({
      color: 0xf9c3d8, roughness: 0.10, metalness: 0.06, transparent: true, opacity: 0.92
    });

    var capGeo = new THREE.CylinderGeometry(0.029, 0.021, 0.30, 18);
    capGeo.translate(0, 0.15, 0);
    var capMesh = new THREE.Mesh(capGeo, liqMat);
    capMesh.position.y = -0.96;
    capMesh.renderOrder = 2;
    root.add(capMesh);

    var shGeo = new THREE.CylinderGeometry(0.106, 0.029, 0.31, 22);
    shGeo.translate(0, 0.155, 0);
    var shMesh = new THREE.Mesh(shGeo, liqMat);
    shMesh.position.y = -0.66;
    shMesh.renderOrder = 2;
    root.add(shMesh);

    var barGeo = new THREE.CylinderGeometry(0.108, 0.108, 0.54, 22);
    barGeo.translate(0, 0.27, 0);
    var barMesh = new THREE.Mesh(barGeo, liqMat);
    barMesh.position.y = -0.35;
    barMesh.renderOrder = 2;
    root.add(barMesh);

    var topMesh = new THREE.Mesh(new THREE.CircleGeometry(0.108, 22), menMat);
    topMesh.rotation.x = -Math.PI / 2;
    topMesh.position.y = 0.19;
    topMesh.renderOrder = 2;
    root.add(topMesh);

    var bulbG = new THREE.Group();
    bulbG.position.y = 0.54;
    root.add(bulbG);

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
    var bulbMesh = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 28), rubberMat);
    bulbMesh.castShadow = true; bulbMesh.receiveShadow = true;
    bulbG.add(bulbMesh);

    var ridgeGeo = new THREE.CylinderGeometry(0.011, 0.013, 0.42, 8);
    for (var k = 0; k < 6; k++) {
      var ang = (k / 6) * Math.PI * 2;
      var ridge = new THREE.Mesh(ridgeGeo, rubberMat);
      ridge.position.set(Math.cos(ang) * 0.165, 0.34, Math.sin(ang) * 0.165);
      ridge.rotation.z = Math.cos(ang) * 0.06;
      ridge.rotation.x = -Math.sin(ang) * 0.06;
      bulbG.add(ridge);
    }

    var glowMat = new THREE.MeshBasicMaterial({
      color: 0xffc20e, transparent: true, opacity: 0.0, side: THREE.DoubleSide
    });
    var glowRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 28), glowMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.01;
    bulbG.add(glowRing);

    var hit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.30, 2.40, 14),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 0.12;
    root.add(hit);

    root.traverse(function (o) { o.userData.clickType = clickType; });

    function setFill(fill) {
      fill = LAB.clamp(fill, 0, 1);
      var capU = LAB.clamp(fill / 0.22, 0, 1);
      capMesh.visible = capU > 0.01;
      capMesh.scale.y = Math.max(0.01, capU);

      var shU = LAB.clamp((fill - 0.20) / 0.25, 0, 1);
      shMesh.visible = shU > 0.01;
      shMesh.scale.set(0.32 + 0.68 * shU, Math.max(0.01, shU), 0.32 + 0.68 * shU);

      var barU = LAB.clamp((fill - 0.44) / 0.56, 0, 1);
      barMesh.visible = barU > 0.01;
      barMesh.scale.y = Math.max(0.01, barU);

      topMesh.visible = barU > 0.02;
      topMesh.position.y = -0.35 + 0.54 * barU + 0.002;
    }

    function setColor(hex) {
      liqMat.color.set(hex);
      menMat.color.set(hex);
    }

    return {
      root: root,
      bulbGroup: bulbG,
      glowMat: glowMat,
      setFill: setFill,
      setColor: setColor
    };
  }

  function buildGlassBeakerShell(rOuter, height) {
    var rIn = rOuter - 0.06;
    var pts = [
      new THREE.Vector2(0.001, 0.00),
      new THREE.Vector2(rOuter - 0.05, 0.00),
      new THREE.Vector2(rOuter, 0.08),
      new THREE.Vector2(rOuter, height - 0.08),
      new THREE.Vector2(rOuter + 0.06, height),
      new THREE.Vector2(rOuter + 0.02, height + 0.03),
      new THREE.Vector2(rIn, height - 0.06),
      new THREE.Vector2(rIn, 0.09),
      new THREE.Vector2(0.001, 0.09)
    ];
    var mat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff, roughness: 0.08, metalness: 0.14,
      transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide
    });
    var mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), mat);
    mesh.castShadow = true;
    mesh.renderOrder = 4;
    return mesh;
  }

  /* ───────────────────────── Crisp Tilted 3D Lab Nameplate Plaque ───────────────────────── */
  function buildLabPlaque(width, height) {
    var root = new THREE.Group();
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 176;
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;

    var frameMat = new THREE.MeshStandardMaterial({ color: 0x0b1f3a, roughness: 0.42, metalness: 0.18 });
    var faceMat  = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.36, metalness: 0.05 });

    var tiltG = new THREE.Group();
    tiltG.position.set(0, height * 0.42, 0);
    tiltG.rotation.x = -0.58; // clearly readable from default orbit camera
    var plate = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, 0.045),
      [frameMat, frameMat, frameMat, frameMat, faceMat, frameMat]
    );
    plate.castShadow = true;
    plate.receiveShadow = true;
    tiltG.add(plate);
    root.add(tiltG);

    var foot = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.036, 0.18), frameMat);
    foot.position.set(0, 0.018, -0.04);
    foot.castShadow = true;
    foot.receiveShadow = true;
    root.add(foot);

    function setText(title, sub) {
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#0b2242';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 10;
      ctx.strokeRect(12, 12, c.width - 24, c.height - 24);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      var fontSize = title.length > 11 ? 52 : 60;
      ctx.font = '800 ' + fontSize + 'px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(title, c.width * 0.5, sub ? 70 : 88);
      if (sub) {
        ctx.fillStyle = '#facc15';
        ctx.font = '800 28px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(sub, c.width * 0.5, 128);
      }
      tex.needsUpdate = true;
    }

    return { root: root, setText: setText };
  }

  /* ───────────────────────── Natural Fruit & Flower Mesh Helpers ───────────────────────── */
  function makeFlowerMesh(petalHex, scale) {
    var g = new THREE.Group();
    var pMat = new THREE.MeshStandardMaterial({ color: petalHex, roughness: 0.45, metalness: 0.02, side: THREE.DoubleSide });
    var petalGeo = new THREE.SphereGeometry(0.11 * scale, 10, 8);
    petalGeo.scale(1.0, 0.32, 1.35);
    for (var i = 0; i < 5; i++) {
      var a = (i / 5) * Math.PI * 2;
      var p = new THREE.Mesh(petalGeo, pMat);
      p.position.set(Math.cos(a) * 0.11 * scale, 0, Math.sin(a) * 0.11 * scale);
      p.rotation.y = -a + Math.PI / 2;
      p.rotation.x = 0.25;
      g.add(p);
    }
    var center = new THREE.Mesh(
      new THREE.SphereGeometry(0.05 * scale, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    center.position.y = 0.03 * scale;
    g.add(center);
    return g;
  }

  function makeLemonMesh(scale) {
    var g = new THREE.Group();
    var mat = new THREE.MeshStandardMaterial({ color: 0xf4d82a, roughness: 0.42, metalness: 0.02 });
    var body = new THREE.Mesh(new THREE.SphereGeometry(0.20 * scale, 18, 14), mat);
    body.scale.set(1.26, 0.92, 0.92);
    body.castShadow = true;
    g.add(body);
    [-1, 1].forEach(function (s) {
      var tip = new THREE.Mesh(new THREE.SphereGeometry(0.065 * scale, 10, 8), mat);
      tip.position.x = s * 0.23 * scale;
      g.add(tip);
    });
    var leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.10 * scale, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x3b8c32, roughness: 0.55 })
    );
    leaf.scale.set(1.5, 0.2, 0.7);
    leaf.position.set(0.12 * scale, 0.17 * scale, 0);
    leaf.rotation.z = 0.45;
    g.add(leaf);
    return g;
  }

  function makeOrangeMesh(scale) {
    var g = new THREE.Group();
    var body = new THREE.Mesh(
      new THREE.SphereGeometry(0.23 * scale, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.50, metalness: 0.02 })
    );
    body.scale.set(1.0, 0.94, 1.0);
    body.castShadow = true;
    g.add(body);
    var calyx = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04 * scale, 0.05 * scale, 0.04 * scale, 6),
      new THREE.MeshStandardMaterial({ color: 0x2d6a27, roughness: 0.65 })
    );
    calyx.position.y = 0.21 * scale;
    g.add(calyx);
    var leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.10 * scale, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x2f7d2b, roughness: 0.55 })
    );
    leaf.scale.set(1.4, 0.2, 0.75);
    leaf.position.set(0.12 * scale, 0.22 * scale, 0);
    leaf.rotation.z = 0.35;
    g.add(leaf);
    return g;
  }

  function makeTamarindPodMesh(scale) {
    var g = new THREE.Group();
    var mat = new THREE.MeshStandardMaterial({ color: 0x7c4a22, roughness: 0.78, metalness: 0.03 });
    // Curved segmented pod (4 plump lobes along a slight arc)
    var pts = [
      [-0.24, 0.06, 0.085],
      [-0.08, 0.01, 0.105],
      [ 0.10, 0.00, 0.102],
      [ 0.25, 0.05, 0.078]
    ];
    pts.forEach(function (p) {
      var seg = new THREE.Mesh(new THREE.SphereGeometry(p[2] * scale, 12, 10), mat);
      seg.scale.set(1.15, 0.82, 0.78);
      seg.position.set(p[0] * scale, p[1] * scale, 0);
      seg.castShadow = true;
      g.add(seg);
    });
    return g;
  }

  /* ───────────────────────── Shared Lab Room & Wooden Bench (Tabs 1–3) ───────────────────────── */
  function buildLabRoom(woodPair, wallPair) {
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

    var woodTopMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo, bumpMap: woodPair.bump, bumpScale: 0.012, roughness: 0.62, metalness: 0.04
    });
    var woodLegMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo, color: 0xe2ccb8, roughness: 0.72, metalness: 0.03
    });
    var apronMat = new THREE.MeshStandardMaterial({ color: 0x6b4224, roughness: 0.76, metalness: 0.03 });

    var topMesh = new THREE.Mesh(new THREE.BoxGeometry(TABLE_W, TABLE_THICK, TABLE_D), woodTopMat);
    topMesh.position.y = -TABLE_THICK * 0.5;
    topMesh.receiveShadow = true; topMesh.castShadow = true;
    g.add(topMesh);

    var apronH = 0.34, insetX = TABLE_W - 0.72, insetZ = TABLE_D - 0.72, apronY = -TABLE_THICK - apronH * 0.5;
    [
      { w: insetX, d: 0.14, x: 0, z: insetZ * 0.5 },
      { w: insetX, d: 0.14, x: 0, z: -insetZ * 0.5 },
      { w: 0.14, d: insetZ, x: insetX * 0.5, z: 0 },
      { w: 0.14, d: insetZ, x: -insetX * 0.5, z: 0 }
    ].forEach(function (r) {
      var rail = new THREE.Mesh(new THREE.BoxGeometry(r.w, apronH, r.d), apronMat);
      rail.position.set(r.x, apronY, r.z);
      rail.castShadow = true; rail.receiveShadow = true;
      g.add(rail);
    });

    var legH = Math.abs(FLOOR_Y) - TABLE_THICK;
    var legGeo = new THREE.CylinderGeometry(0.18, 0.13, legH, 16);
    var lx = TABLE_W * 0.5 - 0.52, lz = TABLE_D * 0.5 - 0.52;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(function (p) {
      var leg = new THREE.Mesh(legGeo, woodLegMat);
      leg.position.set(p[0], -TABLE_THICK - legH * 0.5, p[1]);
      leg.castShadow = true; leg.receiveShadow = true;
      g.add(leg);
    });

    return g;
  }

  /* ───────────────────────── TAB 1: Experiment 1 — Natural Acids ───────────────────────── */
  function buildAcidsGroup(ceramicPair) {
    var g = new THREE.Group();

    // Left: Connected Laboratory Fruit-Press Extractor Stand (x = -2.20)
    var pressRoot = new THREE.Group();
    pressRoot.position.set(-2.20, 0, 0);
    g.add(pressRoot);

    var steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.74 });
    var castMat  = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.55 });
    var darkMat  = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.22 });
    var ceramicMat = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo, bumpMap: ceramicPair.bump, bumpScale: 0.004, roughness: 0.24, metalness: 0.06
    });

    // Heavy cast-metal & porcelain base foot
    var basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 1.48), castMat);
    basePlate.position.y = 0.06;
    basePlate.castShadow = true; basePlate.receiveShadow = true;
    pressRoot.add(basePlate);

    // Sturdy pedestal supporting the elevated pressing bowl cleanly above beaker height
    var pedColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 1.14, 24), castMat);
    pedColumn.position.set(0, 0.69, 0);
    pedColumn.castShadow = true; pedColumn.receiveShadow = true;
    pressRoot.add(pedColumn);
    var pedCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.10, 24), steelMat);
    pedCollar.position.set(0, 1.24, 0);
    pressRoot.add(pedCollar);

    // Sloped stainless/porcelain collector bowl physically sitting atop the pedestal (y = 1.28 -> 1.58)
    var bowlPts = [
      new THREE.Vector2(0.001, 1.28),
      new THREE.Vector2(0.46,  1.28),
      new THREE.Vector2(0.62,  1.42),
      new THREE.Vector2(0.62,  1.58),
      new THREE.Vector2(0.55,  1.58),
      new THREE.Vector2(0.55,  1.42),
      new THREE.Vector2(0.44,  1.36),
      new THREE.Vector2(0.001, 1.36)
    ];
    var collectorBowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 32), ceramicMat);
    collectorBowl.castShadow = true; collectorBowl.receiveShadow = true;
    pressRoot.add(collectorBowl);

    // Perforated stainless strainer plate inside the collector bowl (y = 1.45)
    var strainer = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.50, 0.035, 28), steelMat);
    strainer.position.y = 1.44;
    strainer.receiveShadow = true;
    pressRoot.add(strainer);

    // Juice pool rising inside the collector pan during pressing
    acPressPoolMat = new THREE.MeshStandardMaterial({
      color: 0xf5e67a, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.88
    });
    acPressPoolMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.535, 0.46, 0.12, 28), acPressPoolMat);
    acPressPoolMesh.position.y = 1.43;
    acPressPoolMesh.scale.y = 0.05;
    acPressPoolMesh.visible = false;
    pressRoot.add(acPressPoolMesh);

    // Clear borosilicate splash-guard cylinder sitting on the bowl rim (so fruits stay 100% visible!)
    var guardMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff, roughness: 0.08, metalness: 0.14,
      transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide
    });
    var guardCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.42, 32, 1, true), guardMat);
    guardCyl.position.y = 1.79;
    guardCyl.renderOrder = 4;
    pressRoot.add(guardCyl);
    var guardLip = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.022, 10, 32), steelMat);
    guardLip.rotation.x = Math.PI / 2;
    guardLip.position.y = 2.00;
    pressRoot.add(guardLip);

    // Physically welded drainage spout emerging directly from the collector bowl side wall -> overhanging above beaker mouth!
    var spoutCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 18), steelMat);
    spoutCollar.rotation.z = Math.PI / 2;
    spoutCollar.position.set(0.59, 1.43, 0);
    pressRoot.add(spoutCollar);

    var spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55, 1.43, 0),
      new THREE.Vector3(1.06, 1.40, 0),
      new THREE.Vector3(1.50, 1.33, 0),
      new THREE.Vector3(1.62, 1.27, 0)
    ]);
    var spoutTube = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 18, 0.056, 14, false), steelMat);
    spoutTube.castShadow = true;
    pressRoot.add(spoutTube);
    var spoutTipLip = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.012, 10, 18), steelMat);
    spoutTipLip.position.set(1.62, 1.27, 0);
    spoutTipLip.rotation.y = Math.PI / 2;
    spoutTipLip.rotation.x = 0.42;
    pressRoot.add(spoutTipLip);

    // Sturdy rear press C-frame pillar & overhead screw head
    var pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 2.74, 16), castMat);
    pillar.position.set(-0.62, 1.48, -0.34);
    pillar.castShadow = true;
    pressRoot.add(pillar);
    var topArm = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.22), castMat);
    topArm.position.set(-0.26, 2.82, -0.15);
    topArm.rotation.y = -0.45;
    topArm.castShadow = true;
    pressRoot.add(topArm);
    var screwBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 16), steelMat);
    screwBoss.position.set(0, 2.82, 0);
    pressRoot.add(screwBoss);

    // Animated press plunger (rests cleanly above the splash guard at y = 2.26, presses down to y = 1.72)
    acPressPlunger = new THREE.Group();
    acPressPlunger.position.set(0, 2.26, 0);
    var pRod = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.96, 14), steelMat);
    pRod.position.y = 0.48;
    acPressPlunger.add(pRod);
    var pHandleHub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.11, 18), darkMat);
    pHandleHub.position.y = 0.96;
    acPressPlunger.add(pHandleHub);
    var pCrossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.72, 12), darkMat);
    pCrossBar.rotation.z = Math.PI / 2;
    pCrossBar.position.y = 0.98;
    acPressPlunger.add(pCrossBar);
    [-0.36, 0.36].forEach(function (kx) {
      var knob = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), new THREE.MeshStandardMaterial({ color: 0x0b2242, roughness: 0.4 }));
      knob.position.set(kx, 0.98, 0);
      acPressPlunger.add(knob);
    });
    var pDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.10, 28), steelMat);
    pDisc.castShadow = true;
    acPressPlunger.add(pDisc);
    pressRoot.add(acPressPlunger);

    // Individual 3D fruit samples resting INSIDE the collector strainer at y = 1.46
    acFruitHolders.lemon = new THREE.Group();
    acFruitHolders.lemon.position.y = 1.46;
    var l1 = makeLemonMesh(1.18); l1.position.set(-0.12, 0.19, 0.08);
    var l2 = makeLemonMesh(1.02); l2.position.set(0.20, 0.17, -0.14); l2.rotation.y = 0.75;
    acFruitHolders.lemon.add(l1, l2);

    acFruitHolders.orange = new THREE.Group();
    acFruitHolders.orange.position.y = 1.46;
    var o1 = makeOrangeMesh(1.22); o1.position.set(0, 0.25, 0);
    acFruitHolders.orange.add(o1);

    acFruitHolders.tamarind = new THREE.Group();
    acFruitHolders.tamarind.position.y = 1.46;
    [[-0.10, 0.14, 0.12, 0.2], [0.14, 0.16, -0.12, -0.5], [0.02, 0.26, 0.0, 0.9]].forEach(function (tp) {
      var pod = makeTamarindPodMesh(1.42);
      pod.position.set(tp[0], tp[1], tp[2]); pod.rotation.y = tp[3];
      acFruitHolders.tamarind.add(pod);
    });

    // For plain water control, clean water fills the clear pressing chamber and drains out the welded spout!
    acFruitHolders.water = new THREE.Group();
    acFruitHolders.water.position.y = 1.46;
    var wGeo = new THREE.CylinderGeometry(0.53, 0.52, 0.44, 28);
    wGeo.translate(0, 0.22, 0);
    acWaterChamberMesh = new THREE.Mesh(
      wGeo,
      new THREE.MeshStandardMaterial({ color: 0xbfe2fb, roughness: 0.10, metalness: 0.05, transparent: true, opacity: 0.74 })
    );
    acFruitHolders.water.add(acWaterChamberMesh);

    Object.keys(acFruitHolders).forEach(function (k) {
      acFruitHolders[k].visible = (k === 'lemon');
      pressRoot.add(acFruitHolders[k]);
    });

    // Crisp nameplate plaque in front of the fruit press
    acSamplePlaque = buildLabPlaque(1.46, 0.50);
    acSamplePlaque.root.position.set(0, 0, 0.94);
    pressRoot.add(acSamplePlaque.root);

    // Click hitbox on press/fruit
    var pressHit = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.95, 1.65), new THREE.MeshBasicMaterial({ visible: false }));
    pressHit.position.y = 1.48;
    pressRoot.add(pressHit);
    pressRoot.traverse(function (o) { o.userData.clickType = 'acExtract'; });

    // Continuous curved juice stream emerging directly from the welded spout tip (-0.58, 1.27) into the open beaker (-0.30)!
    acJuiceStreamMat = new THREE.MeshStandardMaterial({
      color: 0xf5e67a, roughness: 0.10, transparent: true, opacity: 0.88
    });
    var jPts = [
      new THREE.Vector3(-0.58, 1.27, 0),
      new THREE.Vector3(-0.42, 1.12, 0),
      new THREE.Vector3(-0.33, 0.72, 0),
      new THREE.Vector3(-0.30, 0.18, 0)
    ];
    acJuiceStreamMesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(jPts), 20, 0.034, 10, false),
      acJuiceStreamMat
    );
    acJuiceStreamMesh.visible = false;
    g.add(acJuiceStreamMesh);

    // Center: Glass Sample Beaker (x = -0.30, top rim y = 1.23 cleanly below welded spout tip y = 1.27!)
    var beakerGroup = new THREE.Group();
    beakerGroup.position.set(-0.30, 0, 0);
    g.add(beakerGroup);

    var bCoaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.80, 0.84, 0.05, 32),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 })
    );
    bCoaster.position.y = 0.025; bCoaster.receiveShadow = true;
    beakerGroup.add(bCoaster);

    var beakerShell = buildGlassBeakerShell(0.68, 1.18);
    beakerShell.position.y = 0.05;
    beakerGroup.add(beakerShell);

    acBeakerLiqCanvas = document.createElement('canvas'); acBeakerLiqCanvas.width = 64; acBeakerLiqCanvas.height = 256;
    acBeakerLiqTex = new THREE.CanvasTexture(acBeakerLiqCanvas); setSRGB(acBeakerLiqTex);
    acBeakerMenCanvas = document.createElement('canvas'); acBeakerMenCanvas.width = 128; acBeakerMenCanvas.height = 128;
    acBeakerMenTex = new THREE.CanvasTexture(acBeakerMenCanvas); setSRGB(acBeakerMenTex);

    acBeakerLiqGroup = new THREE.Group();
    acBeakerLiqGroup.position.y = 0.14;
    var sideGeo = new THREE.CylinderGeometry(0.60, 0.60, 0.84, 32, 1, true);
    sideGeo.translate(0, 0.42, 0);
    var liqSide = new THREE.Mesh(sideGeo, new THREE.MeshStandardMaterial({
      map: acBeakerLiqTex, roughness: 0.14, transparent: true, opacity: 0.84
    }));
    liqSide.renderOrder = 2;
    acBeakerLiqGroup.add(liqSide);

    var liqMen = new THREE.Mesh(
      new THREE.CircleGeometry(0.60, 32),
      new THREE.MeshStandardMaterial({ map: acBeakerMenTex, roughness: 0.10, transparent: true, opacity: 0.90 })
    );
    liqMen.rotation.x = -Math.PI / 2;
    liqMen.position.y = 0.842;
    liqMen.renderOrder = 3;
    acBeakerLiqGroup.add(liqMen);

    acBeakerLiqGroup.scale.y = 0.001;
    acBeakerLiqGroup.visible = false;
    beakerGroup.add(acBeakerLiqGroup);

    // Right side Option A: China Rose petals bowl + extract flask (visible when ind === 'rose')
    acRoseBowlGroup = new THREE.Group();
    acRoseBowlGroup.position.set(2.05, 0, 0);
    var rPlate = makePorcelainPlate(ceramicPair, 2.35, 1.85);
    acRoseBowlGroup.add(rPlate);
    var rFlask = buildGlassBeakerShell(0.50, 1.15);
    rFlask.position.set(-0.42, 0.14, 0);
    var rLiq = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.43, 0.72, 24),
      new THREE.MeshStandardMaterial({ color: 0xf4a6c2, roughness: 0.14, transparent: true, opacity: 0.82 })
    );
    rLiq.position.set(-0.42, 0.54, 0);
    acRoseBowlGroup.add(rFlask, rLiq);
    // Decorative fresh crimson China rose flowers beside the extract flask
    [[0.48, 0.24, -0.24], [0.55, 0.24, 0.30], [0.24, 0.22, 0.42]].forEach(function (fp) {
      var fl = makeFlowerMesh(0xe11d48, 1.35);
      fl.position.set(fp[0], fp[1], fp[2]);
      acRoseBowlGroup.add(fl);
    });
    g.add(acRoseBowlGroup);

    // Right side Option B: Porcelain Litmus Plate (visible when ind === 'litmus')
    acLitmusPlateGroup = new THREE.Group();
    acLitmusPlateGroup.position.set(2.05, 0, 0);
    acLitmusPlateGroup.add(makePorcelainPlate(ceramicPair, 2.85, 2.05));

    acBlueCanvas = document.createElement('canvas'); acBlueCanvas.width = 512; acBlueCanvas.height = 192;
    acBlueTex = new THREE.CanvasTexture(acBlueCanvas); setSRGB(acBlueTex);
    acRedCanvas = document.createElement('canvas'); acRedCanvas.width = 512; acRedCanvas.height = 192;
    acRedTex = new THREE.CanvasTexture(acRedCanvas); setSRGB(acRedTex);

    var stripGeo = new THREE.BoxGeometry(1.18, 0.028, 0.58);
    var bStrip = new THREE.Mesh(stripGeo, new THREE.MeshStandardMaterial({ map: acBlueTex, roughness: 0.86 }));
    bStrip.position.set(-0.66, 0.136, 0); bStrip.castShadow = true; bStrip.receiveShadow = true;
    acLitmusPlateGroup.add(bStrip);

    var rStrip = new THREE.Mesh(stripGeo, new THREE.MeshStandardMaterial({ map: acRedTex, roughness: 0.86 }));
    rStrip.position.set(0.66, 0.136, 0); rStrip.castShadow = true; rStrip.receiveShadow = true;
    acLitmusPlateGroup.add(rStrip);
    acLitmusPlateGroup.visible = false;
    g.add(acLitmusPlateGroup);

    // Steady clickable 3D eye dropper
    acDropper = buildClassicEyeDropper('acDropper');
    acDropper.root.position.set(-0.30, DROPPER_REST_Y, 0);
    acDropper.setColor('#f4a6c2');
    acDropper.setFill(0.82);
    g.add(acDropper.root);

    refreshAcidsVisuals();
    return g;
  }

  function refreshAcidsVisuals() {
    var smp = ACID_SAMPLES[acState.sample];
    Object.keys(acFruitHolders).forEach(function (k) {
      acFruitHolders[k].visible = (k === acState.sample);
    });
    if (acSamplePlaque) acSamplePlaque.setText(smp.plaqueTitle, smp.plaqueSub);
    if (acJuiceStreamMat) acJuiceStreamMat.color.set(smp.juiceHex);
    if (acPressPoolMat) acPressPoolMat.color.set(smp.juiceHex);
    if (acBeakerLiqCanvas) {
      paintBeakerLiquid(acBeakerLiqCanvas, acBeakerLiqTex, acBeakerMenCanvas, acBeakerMenTex, smp.juiceHex, smp.roseHex, acState.roseMix);
    }
    if (acBlueCanvas && acRedCanvas) {
      paintPaperStrip(acBlueCanvas, acBlueTex, '#2474d6', smp.litmusBlueHex, acState.mixBlue, 'BLUE');
      paintPaperStrip(acRedCanvas,  acRedTex,  '#d92648', smp.litmusRedHex,  acState.mixRed,  'RED');
    }
    if (acRoseBowlGroup) acRoseBowlGroup.visible = (acState.ind === 'rose');
    if (acLitmusPlateGroup) acLitmusPlateGroup.visible = (acState.ind === 'litmus');
  }

  /* ───────────────────────── TAB 2: Experiment 2 — Natural Bases ───────────────────────── */
  function buildBasesGroup(ceramicPair) {
    var g = new THREE.Group();

    // Far-left: Raw collected natural sample dish (x = -2.35)
    var rawRoot = new THREE.Group();
    rawRoot.position.set(-2.35, 0, 0);
    rawRoot.add(makePorcelainPlate(ceramicPair, 1.55, 1.55));

    // Clear tilted laboratory plaque in front of the powder tray so students know exactly what the powder is
    bsRawPlaque = buildLabPlaque(1.48, 0.50);
    bsRawPlaque.root.position.set(0, 0, 0.98);
    rawRoot.add(bsRawPlaque.root);
    g.add(rawRoot);

    // Wood ash mound + charred twig
    bsRawHolders.ash = new THREE.Group();
    var ashM = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: 0xcbd2d9, roughness: 0.96 })
    );
    ashM.scale.set(1, 0.65, 1); ashM.position.y = 0.14; ashM.castShadow = true;
    var twig = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.95 }));
    twig.position.set(0.05, 0.36, 0.05); twig.rotation.z = 1.3; twig.rotation.y = 0.4;
    bsRawHolders.ash.add(ashM, twig);

    // Lime powder (Chuna)
    bsRawHolders.lime = new THREE.Group();
    var limeM = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92 })
    );
    limeM.scale.set(1, 0.68, 1); limeM.position.y = 0.14; limeM.castShadow = true;
    bsRawHolders.lime.add(limeM);

    // Baking soda crystals
    bsRawHolders.soda = new THREE.Group();
    var sodaM = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78 })
    );
    sodaM.scale.set(1, 0.62, 1); sodaM.position.y = 0.14; sodaM.castShadow = true;
    bsRawHolders.soda.add(sodaM);

    // Lemon control
    bsRawHolders.lemon = new THREE.Group();
    var lmB = makeLemonMesh(1.35); lmB.position.set(0, 0.36, 0);
    bsRawHolders.lemon.add(lmB);

    Object.keys(bsRawHolders).forEach(function (k) {
      bsRawHolders[k].visible = (k === 'ash');
      rawRoot.add(bsRawHolders[k]);
    });

    // Center-left: Filtered aqueous extract beaker (x = -0.50)
    var bGroup = new THREE.Group();
    bGroup.position.set(-0.50, 0, 0);
    g.add(bGroup);

    var bCoaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.88, 0.05, 32),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 })
    );
    bCoaster.position.y = 0.025; bCoaster.receiveShadow = true;
    bGroup.add(bCoaster);

    var bShell = buildGlassBeakerShell(0.72, 1.62);
    bShell.position.y = 0.05;
    bGroup.add(bShell);

    bsBeakerLiqCanvas = document.createElement('canvas'); bsBeakerLiqCanvas.width = 64; bsBeakerLiqCanvas.height = 256;
    bsBeakerLiqTex = new THREE.CanvasTexture(bsBeakerLiqCanvas); setSRGB(bsBeakerLiqTex);
    bsBeakerMenCanvas = document.createElement('canvas'); bsBeakerMenCanvas.width = 128; bsBeakerMenCanvas.height = 128;
    bsBeakerMenTex = new THREE.CanvasTexture(bsBeakerMenCanvas); setSRGB(bsBeakerMenTex);

    var sGeo = new THREE.CylinderGeometry(0.64, 0.64, 1.05, 32, 1, true);
    sGeo.translate(0, 0.525, 0);
    var bSide = new THREE.Mesh(sGeo, new THREE.MeshStandardMaterial({
      map: bsBeakerLiqTex, roughness: 0.14, transparent: true, opacity: 0.84
    }));
    bSide.position.y = 0.14; bSide.renderOrder = 2;
    bGroup.add(bSide);

    var bMen = new THREE.Mesh(
      new THREE.CircleGeometry(0.64, 32),
      new THREE.MeshStandardMaterial({ map: bsBeakerMenTex, roughness: 0.10, transparent: true, opacity: 0.90 })
    );
    bMen.rotation.x = -Math.PI / 2; bMen.position.y = 1.192; bMen.renderOrder = 3;
    bGroup.add(bMen);

    // Right Option A: China Rose indicator flask + petals
    bsRoseFlaskGroup = new THREE.Group();
    bsRoseFlaskGroup.position.set(1.95, 0, 0);
    bsRoseFlaskGroup.add(makePorcelainPlate(ceramicPair, 2.25, 1.80));
    var fShell = buildGlassBeakerShell(0.50, 1.15); fShell.position.set(-0.38, 0.14, 0);
    var fLiq = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.43, 0.72, 24),
      new THREE.MeshStandardMaterial({ color: 0xf4a6c2, roughness: 0.14, transparent: true, opacity: 0.82 })
    );
    fLiq.position.set(-0.38, 0.54, 0);
    bsRoseFlaskGroup.add(fShell, fLiq);
    [[0.46, 0.24, -0.22], [0.50, 0.24, 0.28]].forEach(function (fp) {
      var fl = makeFlowerMesh(0xe11d48, 1.35);
      fl.position.set(fp[0], fp[1], fp[2]);
      bsRoseFlaskGroup.add(fl);
    });
    g.add(bsRoseFlaskGroup);

    // Right Option B: Turmeric paper plate
    bsTurmericPlateGroup = new THREE.Group();
    bsTurmericPlateGroup.position.set(1.95, 0, 0);
    bsTurmericPlateGroup.add(makePorcelainPlate(ceramicPair, 2.65, 1.90));
    bsTurmCanvas = document.createElement('canvas'); bsTurmCanvas.width = 512; bsTurmCanvas.height = 224;
    bsTurmTex = new THREE.CanvasTexture(bsTurmCanvas); setSRGB(bsTurmTex);
    var tStrip = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 0.028, 0.82),
      new THREE.MeshStandardMaterial({ map: bsTurmTex, roughness: 0.86 })
    );
    tStrip.position.set(0, 0.136, 0); tStrip.castShadow = true; tStrip.receiveShadow = true;
    bsTurmericPlateGroup.add(tStrip);
    bsTurmericPlateGroup.visible = false;
    g.add(bsTurmericPlateGroup);

    // Right Option C: Litmus paper plate
    bsLitmusPlateGroup = new THREE.Group();
    bsLitmusPlateGroup.position.set(1.95, 0, 0);
    bsLitmusPlateGroup.add(makePorcelainPlate(ceramicPair, 2.85, 2.05));
    bsBlueCanvas = document.createElement('canvas'); bsBlueCanvas.width = 512; bsBlueCanvas.height = 192;
    bsBlueTex = new THREE.CanvasTexture(bsBlueCanvas); setSRGB(bsBlueTex);
    bsRedCanvas = document.createElement('canvas'); bsRedCanvas.width = 512; bsRedCanvas.height = 192;
    bsRedTex = new THREE.CanvasTexture(bsRedCanvas); setSRGB(bsRedTex);
    var lGeo = new THREE.BoxGeometry(1.18, 0.028, 0.58);
    var lbS = new THREE.Mesh(lGeo, new THREE.MeshStandardMaterial({ map: bsBlueTex, roughness: 0.86 }));
    lbS.position.set(-0.66, 0.136, 0); lbS.castShadow = true; lbS.receiveShadow = true;
    var lrS = new THREE.Mesh(lGeo, new THREE.MeshStandardMaterial({ map: bsRedTex, roughness: 0.86 }));
    lrS.position.set(0.66, 0.136, 0); lrS.castShadow = true; lrS.receiveShadow = true;
    bsLitmusPlateGroup.add(lbS, lrS);
    bsLitmusPlateGroup.visible = false;
    g.add(bsLitmusPlateGroup);

    // Steady clickable 3D eye dropper
    bsDropper = buildClassicEyeDropper('bsDropper');
    bsDropper.root.position.set(-0.50, DROPPER_REST_Y, 0);
    bsDropper.setColor('#f4a6c2');
    bsDropper.setFill(0.84);
    g.add(bsDropper.root);

    refreshBasesVisuals();
    return g;
  }

  function refreshBasesVisuals() {
    var smp = BASE_SAMPLES[bsState.sample];
    Object.keys(bsRawHolders).forEach(function (k) {
      bsRawHolders[k].visible = (k === bsState.sample);
    });
    if (bsRawPlaque) bsRawPlaque.setText(smp.plaqueTitle, smp.plaqueSub);
    if (bsBeakerLiqCanvas) {
      paintBeakerLiquid(bsBeakerLiqCanvas, bsBeakerLiqTex, bsBeakerMenCanvas, bsBeakerMenTex, smp.liqHex, smp.roseHex, bsState.roseMix);
    }
    if (bsTurmCanvas) {
      paintPaperStrip(bsTurmCanvas, bsTurmTex, '#eab308', smp.turmericHex, bsState.mixTurmeric, 'TURMERIC');
    }
    if (bsBlueCanvas && bsRedCanvas) {
      paintPaperStrip(bsBlueCanvas, bsBlueTex, '#2474d6', smp.litmusBlueHex, bsState.mixBlue, 'BLUE');
      paintPaperStrip(bsRedCanvas,  bsRedTex,  '#d92648', smp.litmusRedHex,  bsState.mixRed,  'RED');
    }
    if (bsRoseFlaskGroup) bsRoseFlaskGroup.visible = (bsState.ind === 'rose');
    if (bsTurmericPlateGroup) bsTurmericPlateGroup.visible = (bsState.ind === 'turmeric');
    if (bsLitmusPlateGroup) bsLitmusPlateGroup.visible = (bsState.ind === 'litmus');
  }

  /* ───────────────────────── TAB 4: Experiment 3 — Testing Natural Water ───────────────────────── */
  function makePhChartTexture() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 188);

    ctx.fillStyle = '#0f2744';
    ctx.font = '800 22px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UNIVERSAL pH REFERENCE CHART', 256, 32);

    var phCols = [
      '#d92626', '#e85124', '#f07a24', '#f4a226', '#e8c42a', '#b8cf36',
      '#2da653', '#1d9b8f', '#2182b8', '#2a62b5', '#3d4ea8', '#5e3b9e', '#6f2c91', '#4c1d78'
    ];
    var sw = 33;
    var startX = 25;
    for (var i = 0; i < 14; i++) {
      var x = startX + i * sw;
      ctx.fillStyle = phCols[i];
      ctx.fillRect(x, 48, sw - 3, 76);
      ctx.fillStyle = '#1e293b';
      ctx.font = '800 17px system-ui, sans-serif';
      ctx.fillText(String(i + 1), x + (sw - 3) * 0.5, 146);
    }
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillStyle = '#b91c1c'; ctx.fillText('← ACIDIC (pH < 7)', 115, 174);
    ctx.fillStyle = '#166534'; ctx.fillText('NEUTRAL (7)', 256, 174);
    ctx.fillStyle = '#1d4ed8'; ctx.fillText('BASIC (pH > 7) →', 398, 174);

    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;
    return tex;
  }

  function buildWaterGroup(ceramicPair, woodPair) {
    var g = new THREE.Group();

    // Left: Collected water sample beaker (x = -1.65)
    var jarG = new THREE.Group();
    jarG.position.set(-1.65, 0, 0.15);
    g.add(jarG);

    var coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.00, 0.06, 32),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 })
    );
    coaster.position.y = 0.03; coaster.receiveShadow = true;
    jarG.add(coaster);

    var jShell = buildGlassBeakerShell(0.80, 1.76);
    jShell.position.y = 0.06;
    jarG.add(jShell);

    wtJarLiqMat = new THREE.MeshStandardMaterial({
      color: 0xcce8fc, roughness: 0.12, metalness: 0.06, transparent: true, opacity: 0.74
    });
    var jLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.15, 32), wtJarLiqMat);
    jLiq.position.y = 0.72; jLiq.renderOrder = 2;
    jarG.add(jLiq);

    wtJarMenMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe, roughness: 0.08, metalness: 0.10, transparent: true, opacity: 0.88
    });
    var jMen = new THREE.Mesh(new THREE.CircleGeometry(0.72, 32), wtJarMenMat);
    jMen.rotation.x = -Math.PI / 2; jMen.position.y = 1.298; jMen.renderOrder = 3;
    jarG.add(jMen);

    // Subtle floating pond algae/leaf specks (visible only for pond water)
    wtAlgaeSpecs = new THREE.Group();
    var spMat = new THREE.MeshStandardMaterial({ color: 0x2d7a46, roughness: 0.7 });
    [[-0.26, 1.28, 0.18], [0.24, 1.28, -0.22], [0.05, 1.28, 0.34], [-0.14, 1.28, -0.32]].forEach(function (sp) {
      var m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.012, 8), spMat);
      m.position.set(sp[0], sp[1], sp[2]);
      wtAlgaeSpecs.add(m);
    });
    wtAlgaeSpecs.visible = false;
    jarG.add(wtAlgaeSpecs);

    wtSamplePlaque = buildLabPlaque(1.56, 0.50);
    wtSamplePlaque.root.position.set(0, 0, 1.12);
    jarG.add(wtSamplePlaque.root);

    // Back-right: 3D Standing Universal pH Chart on wooden easel (x = +1.70, z = -1.35)
    wtPhChartGroup = new THREE.Group();
    wtPhChartGroup.position.set(1.70, 0, -1.38);
    var chartWoodMat = new THREE.MeshStandardMaterial({ map: woodPair.albedo, roughness: 0.68 });
    var easelBase = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.12, 0.42), chartWoodMat);
    easelBase.position.y = 0.06; easelBase.castShadow = true; easelBase.receiveShadow = true;
    wtPhChartGroup.add(easelBase);

    var board = new THREE.Mesh(
      new THREE.BoxGeometry(3.05, 1.15, 0.08),
      [
        chartWoodMat, chartWoodMat, chartWoodMat, chartWoodMat,
        new THREE.MeshStandardMaterial({ map: makePhChartTexture(), roughness: 0.42 }),
        chartWoodMat
      ]
    );
    board.position.set(0, 0.68, 0);
    board.rotation.x = -0.14;
    board.castShadow = true;
    wtPhChartGroup.add(board);
    g.add(wtPhChartGroup);

    // Front-right Option A: Universal Indicator pH Strip on porcelain plate (x = +1.70, z = 0.25)
    wtUnivPlateGroup = new THREE.Group();
    wtUnivPlateGroup.position.set(1.70, 0, 0.25);
    wtUnivPlateGroup.add(makePorcelainPlate(ceramicPair, 2.75, 1.85));
    wtUnivCanvas = document.createElement('canvas'); wtUnivCanvas.width = 512; wtUnivCanvas.height = 204;
    wtUnivTex = new THREE.CanvasTexture(wtUnivCanvas); setSRGB(wtUnivTex);
    var uStrip = new THREE.Mesh(
      new THREE.BoxGeometry(1.98, 0.028, 0.78),
      new THREE.MeshStandardMaterial({ map: wtUnivTex, roughness: 0.86 })
    );
    uStrip.position.set(0, 0.136, 0); uStrip.castShadow = true; uStrip.receiveShadow = true;
    wtUnivPlateGroup.add(uStrip);
    g.add(wtUnivPlateGroup);

    // Front-right Option B: Blue & Red Litmus strips on porcelain plate
    wtLitmusPlateGroup = new THREE.Group();
    wtLitmusPlateGroup.position.set(1.70, 0, 0.25);
    wtLitmusPlateGroup.add(makePorcelainPlate(ceramicPair, 2.85, 1.95));
    wtBlueCanvas = document.createElement('canvas'); wtBlueCanvas.width = 512; wtBlueCanvas.height = 192;
    wtBlueTex = new THREE.CanvasTexture(wtBlueCanvas); setSRGB(wtBlueTex);
    wtRedCanvas = document.createElement('canvas'); wtRedCanvas.width = 512; wtRedCanvas.height = 192;
    wtRedTex = new THREE.CanvasTexture(wtRedCanvas); setSRGB(wtRedTex);
    var wlGeo = new THREE.BoxGeometry(1.18, 0.028, 0.58);
    var wbS = new THREE.Mesh(wlGeo, new THREE.MeshStandardMaterial({ map: wtBlueTex, roughness: 0.86 }));
    wbS.position.set(-0.66, 0.136, 0); wbS.castShadow = true; wbS.receiveShadow = true;
    var wrS = new THREE.Mesh(wlGeo, new THREE.MeshStandardMaterial({ map: wtRedTex, roughness: 0.86 }));
    wrS.position.set(0.66, 0.136, 0); wrS.castShadow = true; wrS.receiveShadow = true;
    wtLitmusPlateGroup.add(wbS, wrS);
    wtLitmusPlateGroup.visible = false;
    g.add(wtLitmusPlateGroup);

    // Steady clickable 3D eye dropper
    wtDropper = buildClassicEyeDropper('wtDropper');
    wtDropper.root.position.set(1.70, DROPPER_REST_Y, 0.25);
    wtDropper.setColor('#cce8fc');
    wtDropper.setFill(0);
    g.add(wtDropper.root);

    refreshWaterVisuals();
    return g;
  }

  function refreshWaterVisuals() {
    var smp = WATER_SAMPLES[wtState.sample];
    if (wtSamplePlaque) wtSamplePlaque.setText(smp.plaqueTitle, smp.plaqueSub);
    if (wtJarLiqMat) wtJarLiqMat.color.set(smp.jarHex);
    if (wtJarMenMat) wtJarMenMat.color.set(smp.jarHex);
    if (wtAlgaeSpecs) wtAlgaeSpecs.visible = (wtState.sample === 'pond');
    if (wtUnivCanvas) {
      paintPaperStrip(wtUnivCanvas, wtUnivTex, '#f3e7a4', smp.univHex, wtState.mixUniv, 'pH PAPER');
    }
    if (wtBlueCanvas && wtRedCanvas) {
      paintPaperStrip(wtBlueCanvas, wtBlueTex, '#2474d6', smp.litmusBlueHex, wtState.mixBlue, 'BLUE');
      paintPaperStrip(wtRedCanvas,  wtRedTex,  '#d92648', smp.litmusRedHex,  wtState.mixRed,  'RED');
    }
    if (wtUnivPlateGroup) wtUnivPlateGroup.visible = (wtState.ind === 'universal');
    if (wtPhChartGroup) wtPhChartGroup.visible = (wtState.ind === 'universal');
    if (wtLitmusPlateGroup) wtLitmusPlateGroup.visible = (wtState.ind === 'litmus');
  }

  /* ───────────────────────── Droplet Physics ───────────────────────── */
  function spawnDroplet(x, y, z, targetY, hexCol, onHit) {
    if (!sharedDropGeo) sharedDropGeo = new THREE.SphereGeometry(0.048, 12, 12);
    var mat = new THREE.MeshStandardMaterial({
      color: hexCol, roughness: 0.12, metalness: 0.04, transparent: true, opacity: 0.88
    });
    var m = new THREE.Mesh(sharedDropGeo, mat);
    m.scale.set(0.85, 1.35, 0.85);
    m.position.set(x, y, z);
    m.castShadow = true;
    scene.add(m);
    activeDrops.push({ mesh: m, mat: mat, y: y, vy: -1.1, targetY: targetY, onHit: onHit });
  }

  function clearActiveDrops() {
    activeDrops.forEach(function (d) { scene.remove(d.mesh); d.mat.dispose(); });
    activeDrops = [];
  }

  /* ───────────────────────── Classification Dock Helpers ───────────────────────── */
  function syncClassifyDock(dockBtnsId, fbId, unlocked, alreadyClassified, expectedNature, pickedNature, waitMsg) {
    var wrap = LAB.$(dockBtnsId);
    var fb = LAB.$(fbId);
    if (!wrap || !fb) return;
    var btns = wrap.querySelectorAll('button[data-cls]');
    btns.forEach(function (b) {
      b.disabled = !unlocked;
      b.classList.remove('picked-ok', 'picked-bad');
      if (pickedNature && b.dataset.cls === pickedNature) {
        b.classList.add(pickedNature === expectedNature ? 'picked-ok' : 'picked-bad');
      }
    });
    if (!unlocked) {
      fb.textContent = waitMsg;
      fb.className = 'dock-fb';
    } else if (alreadyClassified) {
      fb.textContent = 'Correct! Classified as ' + expectedNature.charAt(0).toUpperCase() + expectedNature.slice(1) + ' ✓';
      fb.className = 'dock-fb ok';
    } else if (pickedNature && pickedNature !== expectedNature) {
      fb.textContent = 'Not quite — check the indicator colour and try again!';
      fb.className = 'dock-fb bad';
    } else {
      fb.textContent = 'Now classify this tested sample:';
      fb.className = 'dock-fb';
    }
  }

  /* ───────────────────────── Tab 1 (Acids) Actions & UI ───────────────────────── */
  function resetAcidsSample(keepLog) {
    clearActiveDrops();
    acState.extracted = false;
    acState.tested = false;
    acState.classified = false;
    acState.roseMix = 0;
    acState.mixBlue = 0;
    acState.mixRed = 0;
    if (!keepLog) acState.log = {};
    acAnim.phase = 'idle';
    acAnim.t = 0;
    acAnim.squeeze = 0;
    acAnim.fired = 0;
    acAnim.dx = acState.ind === 'rose' ? -0.30 : 2.05;
    acAnim.dy = DROPPER_REST_Y;
    if (acPressPlunger) acPressPlunger.position.y = 2.26;
    if (acPressPoolMesh) { acPressPoolMesh.visible = false; acPressPoolMesh.scale.y = 0.05; }
    if (acWaterChamberMesh) acWaterChamberMesh.scale.y = 1;
    Object.keys(acFruitHolders).forEach(function (k) {
      if (k !== 'water' && acFruitHolders[k]) acFruitHolders[k].scale.set(1, 1, 1);
    });
    if (acJuiceStreamMesh) acJuiceStreamMesh.visible = false;
    if (acBeakerLiqGroup) { acBeakerLiqGroup.visible = false; acBeakerLiqGroup.scale.y = 0.001; }
    if (acDropper) {
      acDropper.root.position.set(acAnim.dx, acAnim.dy, 0);
      if (acState.ind === 'rose') {
        acDropper.setColor('#f4a6c2');
        acDropper.setFill(0.84);
      } else {
        acDropper.setColor(ACID_SAMPLES[acState.sample].juiceHex);
        acDropper.setFill(0);
      }
    }
    refreshAcidsVisuals();
    updateAcidsUI(null);
  }

  function startAcidExtract() {
    if (activeTab !== 'acids' || acAnim.phase !== 'idle') return;
    if (acState.extracted) return;
    clearActiveDrops();
    acAnim.phase = 'extract';
    acAnim.t = 0;
    updateAcidsUI(null);
  }

  function startAcidTest() {
    if (activeTab !== 'acids' || acAnim.phase !== 'idle') return;
    if (!acState.extracted) {
      startAcidExtract();
      return;
    }
    clearActiveDrops();
    acState.tested = false;
    acState.classified = false;
    acState.roseMix = 0;
    acState.mixBlue = 0;
    acState.mixRed = 0;
    refreshAcidsVisuals();

    acAnim.t = 0;
    acAnim.fired = 0;
    if (acState.ind === 'rose') {
      acAnim.dx = -0.30; acAnim.dy = DROPPER_REST_Y;
      acDropper.setColor('#f4a6c2');
      acDropper.setFill(0.84);
      acAnim.phase = 'roseDrop';
    } else {
      acDropper.setColor(ACID_SAMPLES[acState.sample].juiceHex);
      acDropper.setFill(0);
      acAnim.fx = acAnim.dx; acAnim.fy = acAnim.dy;
      acAnim.tx = -0.30;     acAnim.ty = DROPPER_CLEAR_Y;
      acAnim.phase = 'moveToBeaker';
    }
    updateAcidsUI(null);
  }

  function classifyAcid(picked) {
    if (!acState.tested) return;
    var smp = ACID_SAMPLES[acState.sample];
    if (picked === smp.nature) {
      acState.classified = true;
      acState.log[acState.sample] = {
        name: smp.name,
        change: acState.ind === 'rose' ? smp.roseLabel : smp.litmusLabel,
        nature: smp.nature === 'acidic' ? 'Acidic ✓' : 'Neutral ✓'
      };
    }
    updateAcidsUI(picked);
  }

  function updateAcidsUI(picked) {
    var smp = ACID_SAMPLES[acState.sample];
    LAB.$('ac-cur').textContent = smp.name;
    LAB.$('ac-ext-state').textContent = acState.extracted ? 'Juice extracted in beaker' : (acAnim.phase === 'extract' ? 'Extracting juice...' : 'Fresh sample ready');

    var colEl = LAB.$('ac-color');
    var resEl = LAB.$('ac-result');
    var expEl = LAB.$('ac-explain');

    if (!acState.tested) {
      colEl.textContent = acAnim.phase !== 'idle' && acAnim.phase !== 'extract' ? 'Adding indicator...' : 'Not tested yet';
      colEl.className = '';
      resEl.textContent = acState.extracted ? 'Add indicator next' : 'Extract juice first';
      resEl.className = '';
      expEl.innerHTML = acState.extracted
        ? smp.noteExtract
        : 'Collected <b>' + smp.name + '</b> from the garden! Press <b>Extract juice in lab</b> (or click the 3D fruit press) to extract its juice into the glass beaker.';
    } else {
      colEl.textContent = acState.ind === 'rose' ? smp.roseLabel : smp.litmusLabel;
      colEl.className = smp.nature === 'acidic' ? 'pos' : '';
      resEl.textContent = acState.classified ? (smp.nature === 'acidic' ? 'Acidic (' + smp.acidName + ')' : 'Neutral (Control)') : 'Classify below the scene';
      resEl.className = acState.classified ? (smp.nature === 'acidic' ? 'pos' : '') : '';
      expEl.innerHTML = acState.ind === 'rose' ? smp.noteRose : smp.noteLitmus;
    }

    var extBtn = LAB.$('ac-extract');
    var tstBtn = LAB.$('ac-test');
    extBtn.disabled = acState.extracted || acAnim.phase !== 'idle';
    tstBtn.disabled = !acState.extracted || acAnim.phase !== 'idle';
    extBtn.className = acState.extracted ? 'secondary' : 'primary';
    tstBtn.className = acState.extracted ? 'primary' : 'secondary';

    syncClassifyDock('ac-classify', 'ac-fb', acState.tested, acState.classified, smp.nature, picked,
      acState.extracted ? 'Add indicator to see colour change first' : 'Extract juice & add indicator first');

    var keys = Object.keys(acState.log);
    if (!keys.length) {
      LAB.$('ac-table').innerHTML = '<span class="sub">No garden fruits classified yet.</span>';
    } else {
      LAB.$('ac-table').innerHTML = '<table><thead><tr><th>Sample</th><th>Indicator</th><th>Nature</th></tr></thead><tbody>' +
        keys.map(function (k) {
          var r = acState.log[k];
          return '<tr><td>' + r.name + '</td><td>' + r.change + '</td><td><b>' + r.nature + '</b></td></tr>';
        }).join('') + '</tbody></table>';
    }

    LAB.steps('ac-steps', acState.classified ? 3 : (acState.tested ? 2 : (acState.extracted ? 1 : 0)));
    if (activeTab === 'acids' && chipEl) {
      if (!acState.extracted) chipEl.textContent = 'Step 1: Press Extract juice (or click 3D press) for ' + smp.name;
      else if (!acState.tested) chipEl.textContent = 'Step 2: Click 3D eye dropper or Add indicator';
      else if (!acState.classified) chipEl.textContent = 'Step 3: Classify ' + smp.name + ' below the 3D scene';
      else chipEl.textContent = smp.name + ' classified as ' + smp.nature.toUpperCase() + ' ✓ · Try another fruit!';
    }
  }

  /* ───────────────────────── Tab 3 (Bases) Actions & UI ───────────────────────── */
  function resetBasesSample(keepLog) {
    clearActiveDrops();
    bsState.tested = false;
    bsState.classified = false;
    bsState.roseMix = 0;
    bsState.mixTurmeric = 0;
    bsState.mixBlue = 0;
    bsState.mixRed = 0;
    if (!keepLog) bsState.log = {};
    bsAnim.phase = 'idle';
    bsAnim.t = 0;
    bsAnim.squeeze = 0;
    bsAnim.fired = 0;
    bsAnim.dx = bsState.ind === 'rose' ? -0.50 : 1.95;
    bsAnim.dy = DROPPER_REST_Y;
    if (bsDropper) {
      bsDropper.root.position.set(bsAnim.dx, bsAnim.dy, 0);
      if (bsState.ind === 'rose') {
        bsDropper.setColor('#f4a6c2');
        bsDropper.setFill(0.84);
      } else {
        bsDropper.setColor(BASE_SAMPLES[bsState.sample].liqHex);
        bsDropper.setFill(0);
      }
    }
    refreshBasesVisuals();
    updateBasesUI(null);
  }

  function startBaseTest() {
    if (activeTab !== 'bases' || bsAnim.phase !== 'idle') return;
    clearActiveDrops();
    bsState.tested = false;
    bsState.classified = false;
    bsState.roseMix = 0;
    bsState.mixTurmeric = 0;
    bsState.mixBlue = 0;
    bsState.mixRed = 0;
    refreshBasesVisuals();

    bsAnim.t = 0;
    bsAnim.fired = 0;
    if (bsState.ind === 'rose') {
      bsAnim.dx = -0.50; bsAnim.dy = DROPPER_REST_Y;
      bsDropper.setColor('#f4a6c2');
      bsDropper.setFill(0.84);
      bsAnim.phase = 'roseDrop';
    } else {
      bsDropper.setColor(BASE_SAMPLES[bsState.sample].liqHex);
      bsDropper.setFill(0);
      bsAnim.fx = bsAnim.dx; bsAnim.fy = bsAnim.dy;
      bsAnim.tx = -0.50;     bsAnim.ty = DROPPER_CLEAR_Y;
      bsAnim.phase = 'moveToBeaker';
    }
    updateBasesUI(null);
  }

  function classifyBase(picked) {
    if (!bsState.tested) return;
    var smp = BASE_SAMPLES[bsState.sample];
    if (picked === smp.nature) {
      bsState.classified = true;
      var chg = bsState.ind === 'rose' ? smp.roseLabel : (bsState.ind === 'turmeric' ? smp.turmericLabel : smp.litmusLabel);
      bsState.log[bsState.sample] = {
        name: smp.name,
        change: chg,
        nature: smp.nature === 'basic' ? 'Basic ✓' : 'Acidic ✓'
      };
    }
    updateBasesUI(picked);
  }

  function updateBasesUI(picked) {
    var smp = BASE_SAMPLES[bsState.sample];
    LAB.$('bs-cur').textContent = smp.name;
    LAB.$('bs-src').textContent = smp.source;

    var colEl = LAB.$('bs-color');
    var resEl = LAB.$('bs-result');
    var expEl = LAB.$('bs-explain');

    if (!bsState.tested) {
      colEl.textContent = bsAnim.phase !== 'idle' ? 'Testing sample...' : 'Not tested yet';
      colEl.className = '';
      resEl.textContent = 'Test sample first';
      resEl.className = '';
      expEl.innerHTML = 'Collected <b>' + smp.name + '</b> (' + smp.source.toLowerCase() + '). Press <b>Add indicator drops</b> or click the <b>3D eye dropper</b> to test if it is basic!';
    } else {
      var chg = bsState.ind === 'rose' ? smp.roseLabel : (bsState.ind === 'turmeric' ? smp.turmericLabel : smp.litmusLabel);
      colEl.textContent = chg;
      colEl.className = smp.nature === 'basic' ? 'neg' : 'pos';
      resEl.textContent = bsState.classified ? (smp.nature === 'basic' ? 'Basic (Natural Base)' : 'Acidic (Control)') : 'Classify below the scene';
      resEl.className = bsState.classified ? (smp.nature === 'basic' ? 'neg' : 'pos') : '';
      expEl.innerHTML = bsState.ind === 'rose' ? smp.noteRose : (bsState.ind === 'turmeric' ? smp.noteTurmeric : smp.noteLitmus);
    }

    // Disable & hide Next sample on final sample
    var idx = BASE_ORDER.indexOf(bsState.sample);
    var isLast = idx >= BASE_ORDER.length - 1;
    var nextBtn = LAB.$('bs-next');
    var resetBtn = LAB.$('bs-reset');
    nextBtn.disabled = isLast;
    nextBtn.hidden = isLast;
    resetBtn.classList.toggle('full-span', isLast);
    LAB.$('bs-test').disabled = bsAnim.phase !== 'idle';

    syncClassifyDock('bs-classify', 'bs-fb', bsState.tested, bsState.classified, smp.nature, picked,
      'Add indicator to observe colour change first');

    var keys = Object.keys(bsState.log);
    if (!keys.length) {
      LAB.$('bs-table').innerHTML = '<span class="sub">No natural base samples classified yet.</span>';
    } else {
      LAB.$('bs-table').innerHTML = '<table><thead><tr><th>Sample</th><th>Indicator</th><th>Nature</th></tr></thead><tbody>' +
        keys.map(function (k) {
          var r = bsState.log[k];
          return '<tr><td>' + r.name + '</td><td>' + r.change + '</td><td><b>' + r.nature + '</b></td></tr>';
        }).join('') + '</tbody></table>';
    }

    LAB.steps('bs-steps', bsState.classified ? 3 : (bsState.tested ? 2 : 1));
    if (activeTab === 'bases' && chipEl) {
      chipEl.textContent = !bsState.tested
        ? 'Click 3D eye dropper to test ' + smp.name
        : (!bsState.classified ? 'Classify ' + smp.name + ' below the 3D scene' : smp.name + ' classified ✓');
    }
  }

  /* ───────────────────────── Tab 4 (Water) Actions & UI ───────────────────────── */
  function resetWaterSample(keepLog) {
    clearActiveDrops();
    wtState.tested = false;
    wtState.classified = false;
    wtState.mixUniv = 0;
    wtState.mixBlue = 0;
    wtState.mixRed = 0;
    if (!keepLog) wtState.log = {};
    wtAnim.phase = 'idle';
    wtAnim.t = 0;
    wtAnim.squeeze = 0;
    wtAnim.fired = 0;
    wtAnim.dx = 1.70;
    wtAnim.dy = DROPPER_REST_Y;
    if (wtDropper) {
      wtDropper.root.position.set(wtAnim.dx, wtAnim.dy, 0.25);
      wtDropper.setColor(WATER_SAMPLES[wtState.sample].jarHex);
      wtDropper.setFill(0);
    }
    refreshWaterVisuals();
    updateWaterUI(null);
  }

  function startWaterTest() {
    if (activeTab !== 'water' || wtAnim.phase !== 'idle') return;
    clearActiveDrops();
    wtState.tested = false;
    wtState.classified = false;
    wtState.mixUniv = 0;
    wtState.mixBlue = 0;
    wtState.mixRed = 0;
    refreshWaterVisuals();

    wtDropper.setColor(WATER_SAMPLES[wtState.sample].jarHex);
    wtDropper.setFill(0);
    wtAnim.fx = wtAnim.dx; wtAnim.fy = wtAnim.dy;
    wtAnim.tx = -1.65;     wtAnim.ty = DROPPER_CLEAR_Y;
    wtAnim.t = 0;
    wtAnim.fired = 0;
    wtAnim.phase = 'moveToJar';
    updateWaterUI(null);
  }

  function classifyWater(picked) {
    if (!wtState.tested) return;
    var smp = WATER_SAMPLES[wtState.sample];
    if (picked === smp.nature) {
      wtState.classified = true;
      wtState.log[wtState.sample] = {
        name: smp.name,
        ph: smp.ph,
        nature: smp.nature.charAt(0).toUpperCase() + smp.nature.slice(1) + ' ✓'
      };
    }
    updateWaterUI(picked);
  }

  function updateWaterUI(picked) {
    var smp = WATER_SAMPLES[wtState.sample];
    LAB.$('wt-cur').textContent = smp.name;
    var colEl = LAB.$('wt-color');
    var phEl  = LAB.$('wt-ph');
    var resEl = LAB.$('wt-result');
    var expEl = LAB.$('wt-explain');

    if (!wtState.tested) {
      colEl.textContent = wtAnim.phase !== 'idle' ? 'Testing water...' : 'Not tested yet';
      colEl.className = '';
      phEl.textContent = '—';
      phEl.className = '';
      resEl.textContent = 'Test sample first';
      resEl.className = '';
      expEl.innerHTML = 'Collected <b>' + smp.name + '</b> from the natural water body. Press <b>Test water sample</b> (or click the 3D eye dropper) to pump a sample and compare its colour on the <b>3D pH chart</b>!';
    } else {
      colEl.textContent = wtState.ind === 'universal' ? smp.univLabel : smp.litmusLabel;
      colEl.className = smp.nature === 'acidic' ? 'pos' : (smp.nature === 'basic' ? 'neg' : '');
      phEl.textContent = smp.ph;
      phEl.className = colEl.className;
      resEl.textContent = wtState.classified
        ? (smp.nature === 'acidic' ? 'Acidic (pH < 7)' : (smp.nature === 'basic' ? 'Basic (pH > 7)' : 'Neutral (pH = 7)'))
        : 'Classify by pH below';
      resEl.className = wtState.classified ? colEl.className : '';
      expEl.innerHTML = wtState.ind === 'universal' ? smp.noteUniv : smp.noteLitmus;
    }

    var idx = WATER_ORDER.indexOf(wtState.sample);
    var isLast = idx >= WATER_ORDER.length - 1;
    var nextBtn = LAB.$('wt-next');
    var resetBtn = LAB.$('wt-reset');
    nextBtn.disabled = isLast;
    nextBtn.hidden = isLast;
    resetBtn.classList.toggle('full-span', isLast);
    LAB.$('wt-test').disabled = wtAnim.phase !== 'idle';

    syncClassifyDock('wt-classify', 'wt-fb', wtState.tested, wtState.classified, smp.nature, picked,
      'Test water sample with indicator first');

    var keys = Object.keys(wtState.log);
    if (!keys.length) {
      LAB.$('wt-table').innerHTML = '<span class="sub">No water samples compared yet.</span>';
    } else {
      LAB.$('wt-table').innerHTML = '<table><thead><tr><th>Water</th><th>Observed pH</th><th>Class</th></tr></thead><tbody>' +
        keys.map(function (k) {
          var r = wtState.log[k];
          return '<tr><td>' + r.name + '</td><td>' + r.ph + '</td><td><b>' + r.nature + '</b></td></tr>';
        }).join('') + '</tbody></table>';
    }

    LAB.steps('wt-steps', wtState.classified ? 3 : (wtState.tested ? 2 : 1));
    if (activeTab === 'water' && chipEl) {
      chipEl.textContent = !wtState.tested
        ? 'Click 3D eye dropper to test ' + smp.name
        : (!wtState.classified ? 'Compare colour on 3D pH chart & classify ' + smp.name + ' below' : smp.name + ' (' + smp.ph + ') classified ✓');
    }
  }

  /* ───────────────────────── Camera, Raycasting & Pointer Controls ───────────────────────── */
  function updateCamera(dt) {
    var k = Math.min(1, dt * 8.5);
    cam.theta  += (cam.tTheta  - cam.theta)  * k;
    cam.phi    += (cam.tPhi    - cam.phi)    * k;
    cam.radius += (cam.tRadius - cam.radius) * k;
    cam.tx     += (cam.tTx     - cam.tx)     * k;
    cam.ty     += (cam.tTy     - cam.ty)     * k;
    cam.tz     += (cam.tTz     - cam.tz)     * k;

    targetVec.set(cam.tx, cam.ty, cam.tz);
    var sp = Math.sin(cam.phi);
    camera.position.set(
      cam.tx + cam.radius * sp * Math.sin(cam.theta),
      cam.ty + cam.radius * Math.cos(cam.phi),
      cam.tz + cam.radius * sp * Math.cos(cam.theta)
    );
    camera.lookAt(targetVec);
  }

  function resetCamera() {
    var def = LAB_DEFAULT_CAM;
    cam.tTheta = def.theta; cam.tPhi = def.phi; cam.tRadius = def.radius;
    cam.tTx = def.tx; cam.tTy = def.ty; cam.tTz = def.tz;
  }

  function pickInteractive(clientX, clientY) {
    if (!canvas3d || !camera) return null;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    var targets = [];
    if (activeTab === 'acids') {
      targets = [acidsGroup];
    } else if (activeTab === 'bases') {
      targets = [bsDropper.root];
    } else if (activeTab === 'water') {
      targets = [wtDropper.root];
    }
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
    renderer.toneMappingExposure = 1.10;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    scene.background = skyBgLab;
    scene.fog = new THREE.Fog(0xeaf0f7, 16, 30);

    camera = new THREE.PerspectiveCamera(38, 1.35, 0.1, 90);

    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xbfd0df, 0.96));
    var keyLight = new THREE.DirectionalLight(0xfff9ec, 1.12);
    keyLight.position.set(7.5, 13.0, 8.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xdbeafe, 0.42);
    fillLight.position.set(-7.0, 6.0, 5.0);
    scene.add(fillLight);

    var woodPair    = loadTexturePair('textures/wood-albedo.jpg',    makeFallbackWood,    1, 1);
    var ceramicPair = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    var wallPair    = loadTexturePair('textures/wall-albedo.jpg',    makeFallbackWall,    4, 2);

    var pImg = new Image();
    pImg.crossOrigin = 'anonymous';
    pImg.onload = function () {
      paperImg = pImg;
      refreshAcidsVisuals();
      refreshBasesVisuals();
      refreshWaterVisuals();
    };
    pImg.src = 'textures/paper-albedo.jpg';

    labRoomGroup = buildLabRoom(woodPair, wallPair);
    acidsGroup   = buildAcidsGroup(ceramicPair);
    basesGroup   = buildBasesGroup(ceramicPair);
    waterGroup   = buildWaterGroup(ceramicPair, woodPair);

    scene.add(labRoomGroup);
    scene.add(acidsGroup);
    scene.add(basesGroup);
    scene.add(waterGroup);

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
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 5.0, 14.0);
          pinchDist0 = d;
        }
        return;
      }
      if (pointerMode === 'clickCandidate') {
        if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) >= 8) pointerMode = 'orbit';
      }
      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x, dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX; lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.18, 1.18);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0068,  0.38, 1.38);
      } else if (!pointerMode) {
        hoveredTarget = pickInteractive(ev.clientX, ev.clientY);
        canvas3d.style.cursor = hoveredTarget ? 'pointer' : 'grab';
      }
    });

    function endPtr(ev) {
      var wasClick = pointerMode === 'clickCandidate' && Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) < 8;
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;
      if (wasClick && downTarget) {
        if (downTarget === 'acExtract') startAcidExtract();
        else if (downTarget === 'acDropper') startAcidTest();
        else if (downTarget === 'bsDropper') startBaseTest();
        else if (downTarget === 'wtDropper') startWaterTest();
      }
    }
    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoveredTarget = null; canvas3d.style.cursor = 'grab'; }
    });

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 5.0, 14.0);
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

    if (activeTab === 'acids') {
      var aSmp = ACID_SAMPLES[acState.sample];
      var fruitH = acFruitHolders[acState.sample];
      if (acAnim.phase === 'extract') {
        acAnim.t += dt;
        var et = acAnim.t;
        if (et < 0.45) {
          var u1 = easeInOutCubic(et / 0.45);
          acPressPlunger.position.y = 2.26 - 0.54 * u1;
          if (acState.sample !== 'water' && fruitH) {
            fruitH.scale.set(1 + 0.10 * u1, 1 - 0.28 * u1, 1 + 0.10 * u1);
          }
          acPressPoolMesh.visible = true;
          acPressPoolMesh.scale.y = Math.max(0.08, u1 * 0.85);
          acJuiceStreamMesh.visible = false;
        } else if (et < 1.35) {
          acPressPlunger.position.y = 1.72;
          var u2 = easeInOutCubic((et - 0.45) / 0.90);
          if (acState.sample === 'water' && acWaterChamberMesh) {
            acWaterChamberMesh.scale.y = Math.max(0.05, 1 - 0.92 * u2);
          } else if (fruitH) {
            fruitH.scale.set(1.10 + 0.04 * u2, 0.72 - 0.08 * u2, 1.10 + 0.04 * u2);
          }
          acPressPoolMesh.visible = true;
          acPressPoolMesh.scale.y = 0.85 * (1 - 0.45 * u2);
          acJuiceStreamMesh.visible = true;
          acBeakerLiqGroup.visible = true;
          acBeakerLiqGroup.scale.y = Math.max(0.02, u2);
        } else if (et < 1.75) {
          acJuiceStreamMesh.visible = false;
          var u3 = easeInOutCubic((et - 1.35) / 0.40);
          acPressPlunger.position.y = 1.72 + 0.54 * u3;
          acPressPoolMesh.scale.y = Math.max(0.05, 0.47 * (1 - 0.5 * u3));
        } else {
          acPressPlunger.position.y = 2.26;
          acJuiceStreamMesh.visible = false;
          acBeakerLiqGroup.visible = true;
          acBeakerLiqGroup.scale.y = 1;
          acState.extracted = true;
          acAnim.phase = 'idle';
          acAnim.t = 0;
          updateAcidsUI(null);
        }
      } else if (acAnim.phase === 'roseDrop') {
        acAnim.t += dt;
        acAnim.squeeze = Math.sin(Math.min(1, acAnim.t / 0.45) * Math.PI);
        if (acAnim.fired === 0 && acAnim.t >= 0.10) {
          acAnim.fired = 1;
          spawnDroplet(-0.30, acAnim.dy - DROPPER_TIP_OFFSET, 0, 0.98, '#f4a6c2', function () {
            acState.roseMix = Math.max(acState.roseMix, 0.08);
          });
        } else if (acAnim.fired === 1 && acAnim.t >= 0.26) {
          acAnim.fired = 2;
          spawnDroplet(-0.30, acAnim.dy - DROPPER_TIP_OFFSET, 0, 0.98, '#f4a6c2', null);
        }
        if (acAnim.t >= 0.72) {
          acAnim.squeeze = 0;
          acAnim.phase = 'idle';
          acState.tested = true;
          updateAcidsUI(null);
        }
      } else if (acAnim.phase === 'moveToBeaker' || acAnim.phase === 'moveBlue' || acAnim.phase === 'moveRed' || acAnim.phase === 'returnHome') {
        acAnim.t += dt;
        var dur = (acAnim.phase === 'moveToBeaker' || acAnim.phase === 'moveBlue') ? 0.46 : 0.32;
        var u = easeInOutCubic(Math.min(1, acAnim.t / dur));
        acAnim.dx = acAnim.fx + (acAnim.tx - acAnim.fx) * u;
        acAnim.dy = acAnim.fy + (acAnim.ty - acAnim.fy) * u + ((acAnim.phase === 'moveToBeaker' || acAnim.phase === 'moveBlue') ? Math.sin(u * Math.PI) * 0.20 : 0);
        if (acAnim.t >= dur) {
          acAnim.dx = acAnim.tx; acAnim.dy = acAnim.ty; acAnim.t = 0; acAnim.fired = 0;
          if (acAnim.phase === 'moveToBeaker') acAnim.phase = 'dipPump';
          else if (acAnim.phase === 'moveBlue') acAnim.phase = 'squeezeBlue';
          else if (acAnim.phase === 'moveRed') acAnim.phase = 'squeezeRed';
          else {
            acAnim.phase = 'idle';
            acState.tested = true;
            updateAcidsUI(null);
          }
        }
      } else if (acAnim.phase === 'dipPump') {
        acAnim.t += dt;
        var dt2 = acAnim.t;
        if (dt2 < 0.34) {
          var du = easeInOutCubic(dt2 / 0.34);
          acAnim.dy = DROPPER_CLEAR_Y + (DROPPER_DIP_Y - DROPPER_CLEAR_Y) * du;
          acAnim.squeeze = 0.85 * du;
        } else if (dt2 < 0.86) {
          acAnim.dy = DROPPER_DIP_Y;
          var pu = easeInOutCubic((dt2 - 0.34) / 0.52);
          acAnim.squeeze = 0.85 * (1 - pu);
          acDropper.setFill(pu);
        } else if (dt2 < 1.18) {
          var lu = easeInOutCubic((dt2 - 0.86) / 0.32);
          acAnim.dy = DROPPER_DIP_Y + (DROPPER_CLEAR_Y - DROPPER_DIP_Y) * lu;
          acAnim.squeeze = 0;
        } else {
          acAnim.dy = DROPPER_CLEAR_Y;
          acAnim.fx = -0.30; acAnim.fy = DROPPER_CLEAR_Y;
          acAnim.tx = 2.05 - 0.66; acAnim.ty = DROPPER_REST_Y;
          acAnim.t = 0;
          acAnim.phase = 'moveBlue';
        }
      } else if (acAnim.phase === 'squeezeBlue' || acAnim.phase === 'squeezeRed') {
        acAnim.t += dt;
        var isB = acAnim.phase === 'squeezeBlue';
        acAnim.squeeze = Math.sin(Math.min(1, acAnim.t / 0.40) * Math.PI);
        if (acAnim.fired === 0 && acAnim.t >= 0.10) {
          acAnim.fired = 1;
          acDropper.setFill(isB ? 0.68 : 0.36);
          spawnDroplet(acAnim.dx, acAnim.dy - DROPPER_TIP_OFFSET, 0, PLATE_TOP_Y, aSmp.juiceHex, function () {
            if (isB) acState.mixBlue = Math.max(acState.mixBlue, 0.08);
            else     acState.mixRed  = Math.max(acState.mixRed,  0.08);
          });
        } else if (acAnim.fired === 1 && acAnim.t >= 0.24) {
          acAnim.fired = 2;
          spawnDroplet(acAnim.dx, acAnim.dy - DROPPER_TIP_OFFSET, 0, PLATE_TOP_Y, aSmp.juiceHex, null);
        }
        if (acAnim.t >= 0.54) {
          acAnim.squeeze = 0; acAnim.t = 0;
          acAnim.fx = acAnim.dx; acAnim.fy = acAnim.dy; acAnim.ty = DROPPER_REST_Y;
          if (isB) { acAnim.tx = 2.05 + 0.66; acAnim.phase = 'moveRed'; }
          else     { acAnim.tx = 2.05;        acAnim.phase = 'returnHome'; }
        }
      } else {
        acAnim.squeeze += (0 - acAnim.squeeze) * Math.min(1, dt * 12);
      }

      var dirtyAc = false;
      if (acState.roseMix > 0 && acState.roseMix < 1) { acState.roseMix = Math.min(1, acState.roseMix + dt * 1.45); dirtyAc = true; }
      if (acState.mixBlue > 0 && acState.mixBlue < 1) { acState.mixBlue = Math.min(1, acState.mixBlue + dt * 1.85); dirtyAc = true; }
      if (acState.mixRed  > 0 && acState.mixRed  < 1) { acState.mixRed  = Math.min(1, acState.mixRed  + dt * 1.85); dirtyAc = true; }
      if (dirtyAc) refreshAcidsVisuals();

      acDropper.root.position.set(acAnim.dx, acAnim.dy, 0);
      acDropper.bulbGroup.scale.set(1 - acAnim.squeeze * 0.24, 1 + acAnim.squeeze * 0.04, 1 - acAnim.squeeze * 0.24);
      var tgtAg = hoveredTarget === 'acDropper' && acAnim.phase === 'idle' ? 0.62 : 0;
      acDropper.glowMat.opacity += (tgtAg - acDropper.glowMat.opacity) * Math.min(1, dt * 12);
    } else if (activeTab === 'bases') {
      var bSmp = BASE_SAMPLES[bsState.sample];
      if (bsAnim.phase === 'roseDrop') {
        bsAnim.t += dt;
        bsAnim.squeeze = Math.sin(Math.min(1, bsAnim.t / 0.45) * Math.PI);
        if (bsAnim.fired === 0 && bsAnim.t >= 0.10) {
          bsAnim.fired = 1;
          spawnDroplet(-0.50, bsAnim.dy - DROPPER_TIP_OFFSET, 0, 1.18, '#f4a6c2', function () {
            bsState.roseMix = Math.max(bsState.roseMix, 0.08);
          });
        } else if (bsAnim.fired === 1 && bsAnim.t >= 0.26) {
          bsAnim.fired = 2;
          spawnDroplet(-0.50, bsAnim.dy - DROPPER_TIP_OFFSET, 0, 1.18, '#f4a6c2', null);
        }
        if (bsAnim.t >= 0.72) {
          bsAnim.squeeze = 0; bsAnim.phase = 'idle';
          bsState.tested = true;
          updateBasesUI(null);
        }
      } else if (bsAnim.phase === 'moveToBeaker' || bsAnim.phase === 'moveStrip1' || bsAnim.phase === 'moveStrip2' || bsAnim.phase === 'returnHome') {
        bsAnim.t += dt;
        var bDur = (bsAnim.phase === 'moveToBeaker' || bsAnim.phase === 'moveStrip1') ? 0.46 : 0.32;
        var bu = easeInOutCubic(Math.min(1, bsAnim.t / bDur));
        bsAnim.dx = bsAnim.fx + (bsAnim.tx - bsAnim.fx) * bu;
        bsAnim.dy = bsAnim.fy + (bsAnim.ty - bsAnim.fy) * bu + ((bsAnim.phase === 'moveToBeaker' || bsAnim.phase === 'moveStrip1') ? Math.sin(bu * Math.PI) * 0.20 : 0);
        if (bsAnim.t >= bDur) {
          bsAnim.dx = bsAnim.tx; bsAnim.dy = bsAnim.ty; bsAnim.t = 0; bsAnim.fired = 0;
          if (bsAnim.phase === 'moveToBeaker') bsAnim.phase = 'dipPump';
          else if (bsAnim.phase === 'moveStrip1') bsAnim.phase = 'squeeze1';
          else if (bsAnim.phase === 'moveStrip2') bsAnim.phase = 'squeeze2';
          else {
            bsAnim.phase = 'idle';
            bsState.tested = true;
            updateBasesUI(null);
          }
        }
      } else if (bsAnim.phase === 'dipPump') {
        bsAnim.t += dt;
        var bt2 = bsAnim.t;
        if (bt2 < 0.34) {
          var du2 = easeInOutCubic(bt2 / 0.34);
          bsAnim.dy = DROPPER_CLEAR_Y + (DROPPER_DIP_Y - DROPPER_CLEAR_Y) * du2;
          bsAnim.squeeze = 0.85 * du2;
        } else if (bt2 < 0.86) {
          bsAnim.dy = DROPPER_DIP_Y;
          var pu2 = easeInOutCubic((bt2 - 0.34) / 0.52);
          bsAnim.squeeze = 0.85 * (1 - pu2);
          bsDropper.setFill(pu2);
        } else if (bt2 < 1.18) {
          var lu2 = easeInOutCubic((bt2 - 0.86) / 0.32);
          bsAnim.dy = DROPPER_DIP_Y + (DROPPER_CLEAR_Y - DROPPER_DIP_Y) * lu2;
          bsAnim.squeeze = 0;
        } else {
          bsAnim.dy = DROPPER_CLEAR_Y;
          bsAnim.fx = -0.50; bsAnim.fy = DROPPER_CLEAR_Y;
          bsAnim.tx = bsState.ind === 'turmeric' ? 1.95 : (1.95 - 0.66);
          bsAnim.ty = DROPPER_REST_Y;
          bsAnim.t = 0;
          bsAnim.phase = 'moveStrip1';
        }
      } else if (bsAnim.phase === 'squeeze1' || bsAnim.phase === 'squeeze2') {
        bsAnim.t += dt;
        var isFirst = bsAnim.phase === 'squeeze1';
        bsAnim.squeeze = Math.sin(Math.min(1, bsAnim.t / 0.40) * Math.PI);
        if (bsAnim.fired === 0 && bsAnim.t >= 0.10) {
          bsAnim.fired = 1;
          bsDropper.setFill(isFirst ? 0.64 : 0.34);
          spawnDroplet(bsAnim.dx, bsAnim.dy - DROPPER_TIP_OFFSET, 0, PLATE_TOP_Y, bSmp.liqHex, function () {
            if (bsState.ind === 'turmeric') bsState.mixTurmeric = Math.max(bsState.mixTurmeric, 0.08);
            else if (isFirst) bsState.mixBlue = Math.max(bsState.mixBlue, 0.08);
            else              bsState.mixRed  = Math.max(bsState.mixRed,  0.08);
          });
        } else if (bsAnim.fired === 1 && bsAnim.t >= 0.24) {
          bsAnim.fired = 2;
          spawnDroplet(bsAnim.dx, bsAnim.dy - DROPPER_TIP_OFFSET, 0, PLATE_TOP_Y, bSmp.liqHex, null);
        }
        if (bsAnim.t >= 0.54) {
          bsAnim.squeeze = 0; bsAnim.t = 0;
          bsAnim.fx = bsAnim.dx; bsAnim.fy = bsAnim.dy; bsAnim.ty = DROPPER_REST_Y;
          if (bsState.ind === 'litmus' && isFirst) {
            bsAnim.tx = 1.95 + 0.66; bsAnim.phase = 'moveStrip2';
          } else {
            bsAnim.tx = 1.95; bsAnim.phase = 'returnHome';
          }
        }
      } else {
        bsAnim.squeeze += (0 - bsAnim.squeeze) * Math.min(1, dt * 12);
      }

      var dirtyBs = false;
      if (bsState.roseMix > 0 && bsState.roseMix < 1)         { bsState.roseMix = Math.min(1, bsState.roseMix + dt * 1.45); dirtyBs = true; }
      if (bsState.mixTurmeric > 0 && bsState.mixTurmeric < 1) { bsState.mixTurmeric = Math.min(1, bsState.mixTurmeric + dt * 1.85); dirtyBs = true; }
      if (bsState.mixBlue > 0 && bsState.mixBlue < 1)         { bsState.mixBlue = Math.min(1, bsState.mixBlue + dt * 1.85); dirtyBs = true; }
      if (bsState.mixRed  > 0 && bsState.mixRed  < 1)         { bsState.mixRed  = Math.min(1, bsState.mixRed  + dt * 1.85); dirtyBs = true; }
      if (dirtyBs) refreshBasesVisuals();

      bsDropper.root.position.set(bsAnim.dx, bsAnim.dy, 0);
      bsDropper.bulbGroup.scale.set(1 - bsAnim.squeeze * 0.24, 1 + bsAnim.squeeze * 0.04, 1 - bsAnim.squeeze * 0.24);
      var tgtBg = hoveredTarget === 'bsDropper' && bsAnim.phase === 'idle' ? 0.62 : 0;
      bsDropper.glowMat.opacity += (tgtBg - bsDropper.glowMat.opacity) * Math.min(1, dt * 12);
    } else if (activeTab === 'water') {
      var wSmp = WATER_SAMPLES[wtState.sample];
      if (wtAnim.phase === 'moveToJar' || wtAnim.phase === 'moveStrip1' || wtAnim.phase === 'moveStrip2' || wtAnim.phase === 'returnHome') {
        wtAnim.t += dt;
        var wDur = (wtAnim.phase === 'moveToJar' || wtAnim.phase === 'moveStrip1') ? 0.48 : 0.32;
        var wu = easeInOutCubic(Math.min(1, wtAnim.t / wDur));
        wtAnim.dx = wtAnim.fx + (wtAnim.tx - wtAnim.fx) * wu;
        wtAnim.dy = wtAnim.fy + (wtAnim.ty - wtAnim.fy) * wu + ((wtAnim.phase === 'moveToJar' || wtAnim.phase === 'moveStrip1') ? Math.sin(wu * Math.PI) * 0.22 : 0);
        if (wtAnim.t >= wDur) {
          wtAnim.dx = wtAnim.tx; wtAnim.dy = wtAnim.ty; wtAnim.t = 0; wtAnim.fired = 0;
          if (wtAnim.phase === 'moveToJar') wtAnim.phase = 'dipPump';
          else if (wtAnim.phase === 'moveStrip1') wtAnim.phase = 'squeeze1';
          else if (wtAnim.phase === 'moveStrip2') wtAnim.phase = 'squeeze2';
          else {
            wtAnim.phase = 'idle';
            wtState.tested = true;
            updateWaterUI(null);
          }
        }
      } else if (wtAnim.phase === 'dipPump') {
        wtAnim.t += dt;
        var wt2 = wtAnim.t;
        if (wt2 < 0.34) {
          var du3 = easeInOutCubic(wt2 / 0.34);
          wtAnim.dy = DROPPER_CLEAR_Y + (DROPPER_DIP_Y - DROPPER_CLEAR_Y) * du3;
          wtAnim.squeeze = 0.85 * du3;
        } else if (wt2 < 0.86) {
          wtAnim.dy = DROPPER_DIP_Y;
          var pu3 = easeInOutCubic((wt2 - 0.34) / 0.52);
          wtAnim.squeeze = 0.85 * (1 - pu3);
          wtDropper.setFill(pu3);
        } else if (wt2 < 1.18) {
          var lu3 = easeInOutCubic((wt2 - 0.86) / 0.32);
          wtAnim.dy = DROPPER_DIP_Y + (DROPPER_CLEAR_Y - DROPPER_DIP_Y) * lu3;
          wtAnim.squeeze = 0;
        } else {
          wtAnim.dy = DROPPER_CLEAR_Y;
          wtAnim.fx = -1.65; wtAnim.fy = DROPPER_CLEAR_Y;
          wtAnim.tx = wtState.ind === 'universal' ? 1.70 : (1.70 - 0.66);
          wtAnim.ty = DROPPER_REST_Y;
          wtAnim.t = 0;
          wtAnim.phase = 'moveStrip1';
        }
      } else if (wtAnim.phase === 'squeeze1' || wtAnim.phase === 'squeeze2') {
        wtAnim.t += dt;
        var isW1 = wtAnim.phase === 'squeeze1';
        wtAnim.squeeze = Math.sin(Math.min(1, wtAnim.t / 0.40) * Math.PI);
        if (wtAnim.fired === 0 && wtAnim.t >= 0.10) {
          wtAnim.fired = 1;
          wtDropper.setFill(isW1 ? 0.62 : 0.32);
          spawnDroplet(wtAnim.dx, wtAnim.dy - DROPPER_TIP_OFFSET, 0.25, PLATE_TOP_Y, wSmp.jarHex, function () {
            if (wtState.ind === 'universal') wtState.mixUniv = Math.max(wtState.mixUniv, 0.08);
            else if (isW1) wtState.mixBlue = Math.max(wtState.mixBlue, 0.08);
            else           wtState.mixRed  = Math.max(wtState.mixRed,  0.08);
          });
        } else if (wtAnim.fired === 1 && wtAnim.t >= 0.24) {
          wtAnim.fired = 2;
          spawnDroplet(wtAnim.dx, wtAnim.dy - DROPPER_TIP_OFFSET, 0.25, PLATE_TOP_Y, wSmp.jarHex, null);
        }
        if (wtAnim.t >= 0.54) {
          wtAnim.squeeze = 0; wtAnim.t = 0;
          wtAnim.fx = wtAnim.dx; wtAnim.fy = wtAnim.dy; wtAnim.ty = DROPPER_REST_Y;
          if (wtState.ind === 'litmus' && isW1) {
            wtAnim.tx = 1.70 + 0.66; wtAnim.phase = 'moveStrip2';
          } else {
            wtAnim.tx = 1.70; wtAnim.phase = 'returnHome';
          }
        }
      } else {
        wtAnim.squeeze += (0 - wtAnim.squeeze) * Math.min(1, dt * 12);
      }

      var dirtyWt = false;
      if (wtState.mixUniv > 0 && wtState.mixUniv < 1) { wtState.mixUniv = Math.min(1, wtState.mixUniv + dt * 1.85); dirtyWt = true; }
      if (wtState.mixBlue > 0 && wtState.mixBlue < 1) { wtState.mixBlue = Math.min(1, wtState.mixBlue + dt * 1.85); dirtyWt = true; }
      if (wtState.mixRed  > 0 && wtState.mixRed  < 1) { wtState.mixRed  = Math.min(1, wtState.mixRed  + dt * 1.85); dirtyWt = true; }
      if (dirtyWt) refreshWaterVisuals();

      // Interpolate dropper Z smoothly between jar (0.15) and plate (0.25)
      var zT = LAB.clamp((wtAnim.dx + 1.65) / 3.35, 0, 1);
      wtDropper.root.position.set(wtAnim.dx, wtAnim.dy, 0.15 + 0.10 * zT);
      wtDropper.bulbGroup.scale.set(1 - wtAnim.squeeze * 0.24, 1 + wtAnim.squeeze * 0.04, 1 - wtAnim.squeeze * 0.24);
      var tgtWg = hoveredTarget === 'wtDropper' && wtAnim.phase === 'idle' ? 0.62 : 0;
      wtDropper.glowMat.opacity += (tgtWg - wtDropper.glowMat.opacity) * Math.min(1, dt * 12);
    }

    // Shared falling droplets physics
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

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  /* ───────────────────────── Tab Switching & Stage Reparenting ───────────────────────── */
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

    labRoomGroup.visible = true;
    acidsGroup.visible   = (tabKey === 'acids');
    basesGroup.visible   = (tabKey === 'bases');
    waterGroup.visible   = (tabKey === 'water');

    scene.background = skyBgLab;
    scene.fog.color.copy(skyBgLab);
    scene.fog.near = 16;
    scene.fog.far  = 30;

    resetCamera();
    if (tabKey === 'acids') updateAcidsUI(null);
    else if (tabKey === 'bases') updateBasesUI(null);
    else if (tabKey === 'water') updateWaterUI(null);
    resize3D();
  }

  var wiredAcids = false, wiredBases = false, wiredWater = false;

  LAB.register('acids', {
    init: function () {
      init3DOnce();
      if (!wiredAcids) {
        wiredAcids = true;
        LAB.seg('ac-sample', function (v) { acState.sample = v; resetAcidsSample(true); });
        LAB.seg('ac-ind', function (v) {
          var wasExtracted = acState.extracted;
          acState.ind = v;
          resetAcidsSample(true);
          if (wasExtracted) {
            acState.extracted = true;
            if (acBeakerLiqGroup) { acBeakerLiqGroup.visible = true; acBeakerLiqGroup.scale.y = 1; }
            updateAcidsUI(null);
          }
        });
        LAB.$('ac-extract').addEventListener('click', startAcidExtract);
        LAB.$('ac-test').addEventListener('click', startAcidTest);
        LAB.$('ac-reset').addEventListener('click', function () { resetAcidsSample(false); });
        LAB.$('ac-classify').addEventListener('click', function (ev) {
          var b = ev.target.closest('button[data-cls]');
          if (b && !b.disabled) classifyAcid(b.dataset.cls);
        });
      }
      resetAcidsSample(true);
    },
    show: function () { activateTab('acids'); },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('bases', {
    init: function () {
      init3DOnce();
      if (!wiredBases) {
        wiredBases = true;
        LAB.seg('bs-sample', function (v) { bsState.sample = v; resetBasesSample(true); });
        LAB.seg('bs-ind', function (v) { bsState.ind = v; resetBasesSample(true); });
        LAB.$('bs-test').addEventListener('click', startBaseTest);
        LAB.$('bs-next').addEventListener('click', function () {
          var idx = BASE_ORDER.indexOf(bsState.sample);
          if (idx < BASE_ORDER.length - 1) {
            var nextKey = BASE_ORDER[idx + 1];
            bsState.sample = nextKey;
            var seg = LAB.$('bs-sample');
            seg.querySelectorAll('button[data-v]').forEach(function (b) {
              b.setAttribute('aria-pressed', String(b.dataset.v === nextKey));
            });
            resetBasesSample(true);
          }
        });
        LAB.$('bs-reset').addEventListener('click', function () {
          bsState.sample = BASE_ORDER[0];
          var seg = LAB.$('bs-sample');
          seg.querySelectorAll('button[data-v]').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.dataset.v === BASE_ORDER[0]));
          });
          resetBasesSample(false);
        });
        LAB.$('bs-classify').addEventListener('click', function (ev) {
          var b = ev.target.closest('button[data-cls]');
          if (b && !b.disabled) classifyBase(b.dataset.cls);
        });
      }
      resetBasesSample(true);
    },
    show: function () { activateTab('bases'); },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('water', {
    init: function () {
      init3DOnce();
      if (!wiredWater) {
        wiredWater = true;
        LAB.seg('wt-sample', function (v) { wtState.sample = v; resetWaterSample(true); });
        LAB.seg('wt-ind', function (v) { wtState.ind = v; resetWaterSample(true); });
        LAB.$('wt-test').addEventListener('click', startWaterTest);
        LAB.$('wt-next').addEventListener('click', function () {
          var idx = WATER_ORDER.indexOf(wtState.sample);
          if (idx < WATER_ORDER.length - 1) {
            var nextKey = WATER_ORDER[idx + 1];
            wtState.sample = nextKey;
            var seg = LAB.$('wt-sample');
            seg.querySelectorAll('button[data-v]').forEach(function (b) {
              b.setAttribute('aria-pressed', String(b.dataset.v === nextKey));
            });
            resetWaterSample(true);
          }
        });
        LAB.$('wt-reset').addEventListener('click', function () {
          wtState.sample = WATER_ORDER[0];
          var seg = LAB.$('wt-sample');
          seg.querySelectorAll('button[data-v]').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.dataset.v === WATER_ORDER[0]));
          });
          resetWaterSample(false);
        });
        LAB.$('wt-classify').addEventListener('click', function (ev) {
          var b = ev.target.closest('button[data-cls]');
          if (b && !b.disabled) classifyWater(b.dataset.cls);
        });
      }
      resetWaterSample(true);
    },
    show: function () { activateTab('water'); },
    frame: function (dt) { step3D(dt); }
  });
})();
