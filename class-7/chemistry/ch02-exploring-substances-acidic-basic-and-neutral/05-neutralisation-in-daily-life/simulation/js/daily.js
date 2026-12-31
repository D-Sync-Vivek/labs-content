/* Topic 2.5: Neutralisation in Daily Life — 3D Chemistry Workbench
 * Three top tabs sharing one offline Three.js WebGL scene on a Class 6 wooden lab bench
 * with a minimal studio lab backdrop and Nano Banana PBR textures:
 *   Tab 1 (ant):     Ant Bite Relief — forearm skin patch with red formic acid bite + remedy jar
 *   Tab 2 (soil):    Farm Soil Treatment — wooden planter box with soil, live 3D sprout & pH stake
 *   Tab 3 (factory): Factory Waste Treatment — clear glass effluent tank with smooth vertical
 *                    colour gradient and 3D swimming fish
 * Clicking/tapping anywhere on the 3D glass eye dropper pinches only its black rubber bulb to release drops!
 */
(function () {
  var activeTab = 'ant'; // 'ant' | 'soil' | 'factory'

  /* ───────────────────────── Chemistry Definitions (NCERT Class 7 Curiosity Ch 2 Topic 5) ───────────────────────── */
  var ANT_REMEDIES = {
    baking: {
      name: 'Baking soda paste',
      jarTitle: 'BAKING SODA',
      jarSub: 'MILD BASE',
      type: 'base',
      dropHex: '#e6f0f8',
      jarHex: '#eef5fb',
      bandHex: '#0284c7',
      targetPh: 7.0,
      targetIrritation: 0.0,
      sheenHex: '#f1f7fc',
      status: 'Relieved! (Neutralised)',
      short: 'Relieved (pH 7.0)',
      cls: 'ok',
      note: '<b>Baking soda</b> (sodium hydrogencarbonate) is a <b>mild base</b>. Rubbing moist baking soda onto the bite <b>neutralises the formic acid</b> injected by the ant, raising skin pH to <b>7.0</b> and soothing the burning redness!'
    },
    calamine: {
      name: 'Calamine lotion',
      jarTitle: 'CALAMINE',
      jarSub: 'ZINC CARBONATE',
      type: 'base',
      dropHex: '#f7c5cf',
      jarHex: '#f8cad3',
      bandHex: '#db2777',
      targetPh: 7.0,
      targetIrritation: 0.0,
      sheenHex: '#fce2e7',
      status: 'Relieved! (Neutralised)',
      short: 'Relieved (pH 7.0)',
      cls: 'ok',
      note: '<b>Calamine lotion</b> contains <b>zinc carbonate</b>, a gentle <b>basic</b> substance. It <b>neutralises the acidic formic acid</b> from the ant bite (pH 3.5 → 7.0) and calms the irritated skin!'
    },
    lemon: {
      name: 'Lemon juice',
      jarTitle: 'LEMON JUICE',
      jarSub: 'CITRIC ACID',
      type: 'acid',
      dropHex: '#f5d24e',
      jarHex: '#f6d658',
      bandHex: '#d97706',
      targetPh: 2.5,
      targetIrritation: 1.45,
      sheenHex: '#f5d24e',
      status: 'More irritated! (Too acidic)',
      short: 'Worsened (pH 2.5)',
      cls: 'pos',
      note: '<b>Lemon juice</b> is <b>acidic</b> (citric acid). Adding acid onto an already acidic ant bite drops the pH further to <b>2.5</b>, making the stinging and redness <b>worse</b> instead of neutralising it.'
    },
    water: {
      name: 'Plain water',
      jarTitle: 'PLAIN WATER',
      jarSub: 'NEUTRAL',
      type: 'neutral',
      dropHex: '#b8e0f8',
      jarHex: '#c6e5f8',
      bandHex: '#475569',
      targetPh: 4.0,
      targetIrritation: 0.84,
      sheenHex: '#cde9fb',
      status: 'Mild cooling only (Still acidic)',
      short: 'Still acidic (pH 4.0)',
      cls: 'pos',
      note: '<b>Plain water</b> is <b>neutral</b>, so it gives only brief cooling and slight dilution (pH 3.5 → 4.0) without <b>neutralising</b> the formic acid. A mild base is needed for full relief.'
    }
  };

  var SOIL_CONDS = {
    acidic: { name: 'Too Acidic (pH 4.5)', ph: 4.5, cls: 'pos', label: 'Too acidic' },
    basic:  { name: 'Too Basic (pH 9.5)',  ph: 9.5, cls: 'neg', label: 'Too basic'  }
  };

  var SOIL_TREATS = {
    lime:    { name: 'Slaked lime (Base)',       dropHex: '#e4eff8', type: 'base' },
    compost: { name: 'Organic compost (Acidic)', dropHex: '#7c5333', type: 'acid' },
    water:   { name: 'Plain water',              dropHex: '#bae0f7', type: 'neutral' }
  };

  var FAC_TREATS = {
    lime: {
      name: 'Slaked lime (Base)',
      dropHex: '#e4eff8',
      targetPh: 7.0,
      targetHex: '#3ec6eb',
      targetSafe: 1.0,
      status: 'Safe! Fish thrive (pH 7.0)',
      short: 'Neutralised (pH 7.0)',
      cls: 'ok',
      note: '<b>Slaked lime</b> (calcium hydroxide) is a <b>basic</b> substance. Adding it to acidic factory effluent <b>neutralises the acid</b> (pH 2.5 → 7.0), turning the waste safe and clear so aquatic fish swim briskly and safely!'
    },
    vinegar: {
      name: 'Vinegar (Acid)',
      dropHex: '#e4d5a8',
      targetPh: 1.8,
      targetHex: '#b91c1c',
      targetSafe: -0.35,
      status: 'Danger! More acidic (pH 1.8)',
      short: 'More acidic (pH 1.8)',
      cls: 'pos',
      note: '<b>Vinegar</b> is an <b>acid</b> (acetic acid). Adding more acid to acidic factory waste lowers the pH further to <b>1.8</b> — dangerous for fish and water bodies!'
    },
    water: {
      name: 'Plain water',
      dropHex: '#bae0f7',
      targetPh: 3.0,
      targetHex: '#dc5044',
      targetSafe: 0.12,
      status: 'Still acidic & unsafe (pH 3.0)',
      short: 'Still acidic (pH 3.0)',
      cls: 'pos',
      note: '<b>Plain water</b> only dilutes the effluent slightly (pH 2.5 → 3.0). Without a <b>base</b> like slaked lime to neutralise the acid, the factory waste remains harmful to aquatic life.'
    }
  };

  function soilResult(condKey, treatKey) {
    if (condKey === 'acidic') {
      if (treatKey === 'lime') {
        return {
          targetPh: 7.0, health: 1.0,
          status: 'Healthy & thriving! (pH 7.0)',
          short: 'Neutralised (pH 7.0)',
          cls: 'ok',
          note: 'Excess chemical fertilisers make soil <b>too acidic</b> (pH 4.5). Treating acidic soil with a <b>base</b> like <b>slaked lime</b> (calcium hydroxide) or quicklime neutralises it to <b>pH 7.0</b>, so the sprout grows tall, green, and perky!'
        };
      }
      if (treatKey === 'compost') {
        return {
          targetPh: 3.5, health: -0.4,
          status: 'Drooping! Soil more acidic (pH 3.5)',
          short: 'More acidic (pH 3.5)',
          cls: 'pos',
          note: '<b>Organic compost</b> releases natural <b>acids</b> as it decomposes. Adding it to already acidic soil drops the pH further to <b>3.5</b>, stressing the crop sprout!'
        };
      }
      return {
        targetPh: 4.7, health: 0.08,
        status: 'Still too acidic (pH 4.7)',
        short: 'Still acidic (pH 4.7)',
        cls: 'pos',
        note: '<b>Plain water</b> moistens the soil but cannot neutralise excess acid (pH stays near <b>4.7</b>). Acidic farm soil needs a basic substance like <b>slaked lime</b>.'
      };
    }

    // condKey === 'basic'
    if (treatKey === 'compost') {
      return {
        targetPh: 7.0, health: 1.0,
        status: 'Healthy & thriving! (pH 7.0)',
        short: 'Neutralised (pH 7.0)',
        cls: 'ok',
        note: 'When farm soil is <b>too basic</b> (pH 9.5), farmers add <b>organic matter (compost)</b>. Organic matter releases gentle <b>acids</b> that neutralise the excess base back to <b>pH 7.0</b>, helping the crop sprout flourish!'
      };
    }
    if (treatKey === 'lime') {
      return {
        targetPh: 10.5, health: -0.4,
        status: 'Drooping! Soil more basic (pH 10.5)',
        short: 'More basic (pH 10.5)',
        cls: 'neg',
        note: '<b>Slaked lime</b> is a <b>base</b>. Adding a base to soil that is already too basic pushes the pH up to <b>10.5</b>, making it even harder for the plant to absorb nutrients!'
      };
    }
    return {
      targetPh: 9.3, health: 0.08,
      status: 'Still too basic (pH 9.3)',
      short: 'Still basic (pH 9.3)',
      cls: 'neg',
      note: '<b>Plain water</b> does not neutralise basic soil (pH stays near <b>9.3</b>). Basic soil needs <b>organic compost</b>, which releases acids to restore balance.'
    };
  }

  /* ───────────────────────── Per-Tab State ───────────────────────── */
  var state = {
    ant: {
      remedy: 'baking',
      tested: false,
      ph: 3.5,
      targetPh: 3.5,
      irritation: 1.0,       // 1.0 = red ant bite, 0.0 = calm relieved, 1.45 = worsened
      targetIrritation: 1.0,
      sheen: 0.0,            // wet/paste sheen fades after applying
      sheenHex: '#f1f7fc',
      mix: 0,
      testedKeys: {},
      log: []
    },
    soil: {
      cond: 'acidic',
      treat: 'lime',
      tested: false,
      ph: 4.5,
      targetPh: 4.5,
      health: 0.0,           // 0 = stressed, 1 = thriving tall green, -0.4 = drooped worse
      targetHealth: 0.0,
      damp: 0.0,
      dampHex: '#e4eff8',
      mix: 0,
      solvedConds: {},
      log: []
    },
    factory: {
      treat: 'lime',
      tested: false,
      ph: 2.5,
      targetPh: 2.5,
      startHex: '#d93848',
      targetHex: '#d93848',
      mix: 0,
      safe: 0.0,             // 0 = acidic cautious, 1 = safe brisk swimming, -0.35 = worse
      targetSafe: 0.0,
      testedKeys: {},
      log: []
    }
  };

  /* ───────────────────────── Exact Class 6 Bench & World Constants ───────────────────────── */
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  var BOTTLE_REST_Y = 3.02;
  var DROPPER_TIP_OFFSET = 1.03;

  var ANT_BITE_X = 0.42;
  var ANT_BITE_Y = 0.82;
  var ANT_BITE_Z = 0.04;

  var SOIL_DROP_X = -0.58;
  var SOIL_TOP_Y  = 0.94;
  var SOIL_DROP_Z = 0.24;

  var TANK_LIQ_Y = 1.44;

  /* ───────────────────────── Shared 3D Engine Variables ───────────────────────── */
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var antGroup, soilGroup, factoryGroup;

  // Classic 3D glass eye dropper (shared across tabs)
  var bottleGroup, bulbGroup, bottleLiquidMat, bottleMeniscusMat, bottleHighlightMat;
  var hoveredBottle = false;

  // Tab 1 (Ant Bite) dynamic 3D objects
  var skinCanvas, skinTex, biteBumpMesh, biteBumpMat;
  var jarLabelCanvas, jarLabelTex, jarContentMat;

  // Tab 2 (Farm Soil) dynamic 3D objects
  var soilCanvas, soilTex;
  var plantGroup, plantStemMesh, plantLeaves = [], plantBudMesh;
  var plantMat, budMat;
  var phStakeCanvas, phStakeTex, lastStakePh = -1;

  // Tab 3 (Factory Waste) dynamic 3D objects
  var tankLiqCanvas, tankLiqTex, tankLiqMat;
  var tankMenCanvas, tankMenTex, tankMenMat;
  var tankLabelCanvas, tankLabelTex, lastTankPh = -1;
  var tankRippleMesh, tankRippleMat;
  var fishList = []; // { root, tail, phase, rx, rz, baseY, speedMul, dir }

  // Falling 3D droplets & dropper squeeze state
  var sharedDropGeo = null;
  var activeDrops = []; // { mesh, mat, x, y, z, vy, targetY, onHit }
  var anim = {
    busy: false,
    tab: null,
    t: 0,
    squeeze: 0,
    dropsFired: 0,
    rippleT: -1
  };
  var simTime = 0;

  // Orbit camera state
  var DEFAULT_CAM = { theta: 0.16, phi: 1.13, radius: 9.6, ty: 1.62 };
  var targetVec = new THREE.Vector3(0, DEFAULT_CAM.ty, 0);
  var cam = {
    theta: DEFAULT_CAM.theta, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radius, ty: DEFAULT_CAM.ty,
    tTheta: DEFAULT_CAM.theta, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radius, tTy: DEFAULT_CAM.ty
  };

  // Pointer & raycaster state
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null; // 'orbit' | 'pinch' | 'bottleCandidate' | null
  var downPos = { x: 0, y: 0 };
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;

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

  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbaStr(rgb, a) {
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + LAB.clamp(a, 0, 1).toFixed(3) + ')';
  }

  function lerpColor(hexA, hexB, t) {
    var a = hexToRgb(hexA), b = hexToRgb(hexB);
    t = LAB.clamp(t, 0, 1);
    return {
      r: Math.round(a.r + (b.r - a.r) * t),
      g: Math.round(a.g + (b.g - a.g) * t),
      b: Math.round(a.b + (b.b - a.b) * t)
    };
  }

  function dropperHomeForTab(tabKey) {
    if (tabKey === 'ant')  return { x: ANT_BITE_X,  y: BOTTLE_REST_Y, z: ANT_BITE_Z };
    if (tabKey === 'soil') return { x: SOIL_DROP_X, y: BOTTLE_REST_Y, z: SOIL_DROP_Z };
    return { x: 0, y: BOTTLE_REST_Y, z: 0 };
  }

  /* ───────────────────────── Nano Banana Texture Loaders + Immediate Fallbacks ───────────────────────── */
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
    var rand = seeded(702501);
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
    var rand = seeded(702502);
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

  /* ───────────────────────── Dynamic Canvas Textures (Smooth Gradients Only) ───────────────────────── */
  function paintSkinTexture() {
    if (!skinCanvas || !skinTex) return;
    var ctx = skinCanvas.getContext('2d');
    var w = skinCanvas.width, h = skinCanvas.height;

    // Warm smooth skin base with subtle realistic tonal variation
    ctx.fillStyle = '#e6b28d';
    ctx.fillRect(0, 0, w, h);

    var rand = seeded(702511);
    for (var i = 0; i < 420; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,232,212,0.10)' : 'rgba(165,102,68,0.08)';
      ctx.fillRect(rand() * w, rand() * h, 4 + rand() * 8, 2 + rand() * 4);
    }

    // Top of horizontal cylinder rotated +PI/2 around Z sits at u = 0.25 (x = 128), v = 0.50 (y = 256)
    var cx = w * 0.25;
    var cy = h * 0.50;
    var irr = LAB.clamp(state.ant.irritation, 0, 1.5);

    if (irr > 0.01) {
      // Smooth outer red inflammation halo fading exact RGB to alpha 0
      var outerRgb = hexToRgb('#e02828');
      var outerR = 46 + irr * 34;
      var outerA = Math.min(0.86, irr * 0.62);
      var gOuter = ctx.createRadialGradient(cx, cy, 0, cx, cy, outerR);
      gOuter.addColorStop(0.00, rgbaStr(outerRgb, outerA));
      gOuter.addColorStop(0.45, rgbaStr(outerRgb, outerA * 0.72));
      gOuter.addColorStop(0.78, rgbaStr(outerRgb, outerA * 0.26));
      gOuter.addColorStop(1.00, rgbaStr(outerRgb, 0));
      ctx.fillStyle = gOuter;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fill();

      // Deeper crimson ant bite core fading exact RGB to alpha 0
      var coreRgb = hexToRgb('#b91c1c');
      var coreR = 16 + irr * 13;
      var coreA = Math.min(0.95, irr * 0.78);
      var gCore = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
      gCore.addColorStop(0.00, rgbaStr(coreRgb, coreA));
      gCore.addColorStop(0.55, rgbaStr(coreRgb, coreA * 0.65));
      gCore.addColorStop(1.00, rgbaStr(coreRgb, 0));
      ctx.fillStyle = gCore;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft remedy sheen expanding smoothly over bite site when applied
    if (state.ant.sheen > 0.01) {
      var sRgb = hexToRgb(state.ant.sheenHex);
      var sR = 26 + state.ant.sheen * 42;
      var sA = state.ant.sheen * 0.48;
      var gSheen = ctx.createRadialGradient(cx, cy, 0, cx, cy, sR);
      gSheen.addColorStop(0.00, rgbaStr(sRgb, sA));
      gSheen.addColorStop(0.60, rgbaStr(sRgb, sA * 0.65));
      gSheen.addColorStop(1.00, rgbaStr(sRgb, 0));
      ctx.fillStyle = gSheen;
      ctx.beginPath();
      ctx.arc(cx, cy, sR, 0, Math.PI * 2);
      ctx.fill();
    }

    skinTex.needsUpdate = true;

    // Sync subtle 3D raised wheal bump on top of forearm
    if (biteBumpMesh && biteBumpMat) {
      var bScale = 0.08 + irr * 0.92;
      biteBumpMesh.scale.set(bScale, Math.max(0.04, irr * 0.42), bScale);
      var bumpRgb = lerpColor('#e6b28d', '#d62828', LAB.clamp(irr, 0, 1));
      biteBumpMat.color.setRGB(bumpRgb.r / 255, bumpRgb.g / 255, bumpRgb.b / 255);
      biteBumpMesh.visible = irr > 0.04;
    }
  }

  function paintRemedyJarLabel() {
    if (!jarLabelCanvas || !jarLabelTex) return;
    var rem = ANT_REMEDIES[state.ant.remedy];
    var ctx = jarLabelCanvas.getContext('2d');
    var w = jarLabelCanvas.width, h = jarLabelCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Front label panel centered at u = 0.25 (facing +Z after rotation.y = -PI/2)
    var fx = w * 0.25;
    ctx.fillStyle = '#ffffff';
    LAB.roundRect(ctx, fx - 122, 26, 244, h - 52, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,33,71,0.28)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Coloured header band
    ctx.fillStyle = rem.bandHex;
    LAB.roundRect(ctx, fx - 122, 26, 244, 48, 14);
    ctx.fill();
    ctx.fillRect(fx - 122, 56, 244, 18);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 20px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('REMEDY JAR', fx, 52);

    ctx.fillStyle = '#002147';
    ctx.font = '800 27px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(rem.jarTitle, fx, h * 0.56);

    ctx.fillStyle = '#64748b';
    ctx.font = '700 18px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(rem.jarSub, fx, h * 0.76);

    jarLabelTex.needsUpdate = true;
    if (jarContentMat) jarContentMat.color.set(rem.jarHex);
  }

  function paintSoilTexture() {
    if (!soilCanvas || !soilTex) return;
    var ctx = soilCanvas.getContext('2d');
    var w = soilCanvas.width, h = soilCanvas.height;

    // Rich dark soil bed; shifts subtly warmer/richer as soil reaches fertile neutral pH 7.0
    var fertile = LAB.clamp(state.soil.health, 0, 1);
    var baseRgb = lerpColor('#5a402c', '#3d2817', fertile);
    ctx.fillStyle = 'rgb(' + baseRgb.r + ',' + baseRgb.g + ',' + baseRgb.b + ')';
    ctx.fillRect(0, 0, w, h);

    var rand = seeded(702522);
    for (var i = 0; i < 1600; i++) {
      var x = rand() * w, y = rand() * h;
      var r = 1.2 + rand() * 3.8;
      var pick = rand();
      if (pick < 0.45) ctx.fillStyle = 'rgba(28,16,8,0.28)';
      else if (pick < 0.85) ctx.fillStyle = 'rgba(118,86,58,0.22)';
      else ctx.fillStyle = 'rgba(176,154,126,0.26)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Smooth radial moisture/treatment diffusion patch around droplet landing zone
    if (state.soil.damp > 0.01) {
      var u = LAB.clamp(state.soil.damp, 0, 1);
      // Map world (SOIL_DROP_X, SOIL_DROP_Z) into soil plane UV (plane w=3.36, d=2.06)
      var dx = (0.5 + SOIL_DROP_X / 3.36) * w;
      var dy = (0.5 + SOIL_DROP_Z / 2.06) * h;
      var dRgb = hexToRgb(state.soil.dampHex);
      var rad = 40 + u * 120;
      var g = ctx.createRadialGradient(dx, dy, 0, dx, dy, rad);
      g.addColorStop(0.00, rgbaStr(dRgb, 0.46 * u));
      g.addColorStop(0.55, rgbaStr(dRgb, 0.24 * u));
      g.addColorStop(1.00, rgbaStr(dRgb, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(dx, dy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    soilTex.needsUpdate = true;
  }

  function paintPhStake(phVal) {
    if (!phStakeCanvas || !phStakeTex) return;
    var rounded = Math.round(phVal * 10) / 10;
    if (Math.abs(rounded - lastStakePh) < 0.01) return;
    lastStakePh = rounded;

    var ctx = phStakeCanvas.getContext('2d');
    var w = phStakeCanvas.width, h = phStakeCanvas.height;

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Header
    ctx.fillStyle = '#002147';
    ctx.fillRect(8, 8, w - 16, 62);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 32px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('SOIL pH', w * 0.5, 40);

    // Live numeric pH readout
    var numCol = rounded < 6.2 ? '#dc2626' : (rounded > 7.8 ? '#1d4ed8' : '#117a4f');
    ctx.fillStyle = numCol;
    ctx.font = '800 54px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(rounded.toFixed(1), w * 0.5, 114);

    // Vertical pH colour bar (top pH 11 basic blue -> middle pH 7 neutral green -> bottom pH 3 acidic red)
    var bx = 46, by = 158, bw = 54, bh = 310;
    var barGrad = ctx.createLinearGradient(0, by, 0, by + bh);
    barGrad.addColorStop(0.00, '#2563eb');
    barGrad.addColorStop(0.45, '#16a34a');
    barGrad.addColorStop(0.55, '#16a34a');
    barGrad.addColorStop(1.00, '#dc2626');
    ctx.fillStyle = barGrad;
    LAB.roundRect(ctx, bx, by, bw, bh, 12);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Scale labels on right
    ctx.fillStyle = '#334155';
    ctx.textAlign = 'left';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText('11 Base', bx + bw + 14, by + 16);
    ctx.fillStyle = '#117a4f';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText('7 Safe', bx + bw + 14, by + bh * 0.5);
    ctx.fillStyle = '#334155';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText('3 Acid', bx + bw + 14, by + bh - 12);

    // Pointer triangle at current pH
    var norm = LAB.clamp((11 - rounded) / 8, 0, 1);
    var py = by + norm * bh;
    ctx.fillStyle = '#002147';
    ctx.beginPath();
    ctx.moveTo(bx - 4, py);
    ctx.lineTo(bx - 30, py - 14);
    ctx.lineTo(bx - 30, py + 14);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx + 3, py);
    ctx.lineTo(bx + bw - 3, py);
    ctx.stroke();

    phStakeTex.needsUpdate = true;
  }

  function paintTankLiquid(startHex, targetHex, mixAmt) {
    if (!tankLiqCanvas || !tankMenCanvas) return;
    var u = LAB.clamp(mixAmt, 0, 1);

    // 1. Smooth top-to-bottom vertical linear gradient sweeping down the effluent tank walls
    var ctx = tankLiqCanvas.getContext('2d');
    var w = tankLiqCanvas.width, h = tankLiqCanvas.height;
    if (u <= 0.005) {
      ctx.fillStyle = startHex;
      ctx.fillRect(0, 0, w, h);
    } else if (u >= 0.995) {
      ctx.fillStyle = targetHex;
      ctx.fillRect(0, 0, w, h);
    } else {
      var tRgb = hexToRgb(targetHex);
      ctx.fillStyle = startHex;
      ctx.fillRect(0, 0, w, h);
      var front = u * 1.38;
      var stop0 = LAB.clamp(front - 0.56, 0, 1);
      var stop1 = LAB.clamp(front, 0.05, 1);
      var grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, rgbaStr(tRgb, Math.min(1, u * 1.8)));
      if (stop0 > 0 && stop0 < stop1) {
        grad.addColorStop(stop0, rgbaStr(tRgb, Math.min(1, u * 1.45)));
      }
      grad.addColorStop(stop1, rgbaStr(tRgb, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    tankLiqTex.needsUpdate = true;

    // 2. Smooth radial gradient expanding across the top meniscus surface (exact RGB to alpha 0)
    var mctx = tankMenCanvas.getContext('2d');
    var mw = tankMenCanvas.width, mh = tankMenCanvas.height;
    mctx.fillStyle = startHex;
    mctx.fillRect(0, 0, mw, mh);
    if (u > 0.005) {
      var mRgb = hexToRgb(targetHex);
      var rad = Math.max(mw, mh) * (0.12 + 0.62 * Math.min(1, u * 1.35));
      var ma = Math.min(1, u * 1.65);
      var mg = mctx.createRadialGradient(mw * 0.5, mh * 0.5, 0, mw * 0.5, mh * 0.5, rad);
      mg.addColorStop(0.0, rgbaStr(mRgb, ma));
      mg.addColorStop(0.6, rgbaStr(mRgb, ma * 0.85));
      mg.addColorStop(1.0, rgbaStr(mRgb, 0));
      mctx.fillStyle = mg;
      mctx.fillRect(0, 0, mw, mh);
    }
    tankMenTex.needsUpdate = true;
  }

  function paintTankFrontLabel(phVal) {
    if (!tankLabelCanvas || !tankLabelTex) return;
    var rounded = Math.round(phVal * 10) / 10;
    if (Math.abs(rounded - lastTankPh) < 0.01) return;
    lastTankPh = rounded;

    var ctx = tankLabelCanvas.getContext('2d');
    var w = tankLabelCanvas.width, h = tankLabelCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle white graduated markings on right side of front glass
    ctx.strokeStyle = 'rgba(255,255,255,0.84)';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 3;
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    [
      { y: h * 0.24, txt: 'MAX' },
      { y: h * 0.48, txt: '500 L' },
      { y: h * 0.72, txt: '250 L' }
    ].forEach(function (m) {
      ctx.beginPath();
      ctx.moveTo(w - 115, m.y);
      ctx.lineTo(w - 86, m.y);
      ctx.stroke();
      ctx.fillText(m.txt, w - 122, m.y);
    });

    // Crisp tank badge at bottom-left corner of glass
    var isSafe = rounded >= 6.4 && rounded <= 7.6;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    LAB.roundRect(ctx, 28, h - 108, 268, 76, 12);
    ctx.fill();
    ctx.strokeStyle = isSafe ? '#117a4f' : '#dc2626';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#002147';
    ctx.font = '800 22px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('EFFLUENT TANK', 44, h - 80);

    ctx.fillStyle = isSafe ? '#117a4f' : '#dc2626';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText('pH ' + rounded.toFixed(1) + (isSafe ? ' · SAFE' : ' · ACIDIC'), 44, h - 49);

    tankLabelTex.needsUpdate = true;
  }

  function syncDropperAppearance() {
    if (!bottleLiquidMat) return;
    if (activeTab === 'ant') {
      var rem = ANT_REMEDIES[state.ant.remedy];
      bottleLiquidMat.color.set(rem.dropHex);
      bottleLiquidMat.opacity = 0.86;
      if (bottleMeniscusMat) bottleMeniscusMat.color.set(rem.dropHex);
      if (chipEl) chipEl.textContent = 'Click dropper to apply ' + rem.name;
    } else if (activeTab === 'soil') {
      var st = SOIL_TREATS[state.soil.treat];
      bottleLiquidMat.color.set(st.dropHex);
      bottleLiquidMat.opacity = 0.86;
      if (bottleMeniscusMat) bottleMeniscusMat.color.set(st.dropHex);
      if (chipEl) chipEl.textContent = 'Click dropper to add ' + st.name;
    } else {
      var ft = FAC_TREATS[state.factory.treat];
      bottleLiquidMat.color.set(ft.dropHex);
      bottleLiquidMat.opacity = 0.86;
      if (bottleMeniscusMat) bottleMeniscusMat.color.set(ft.dropHex);
      if (chipEl) chipEl.textContent = 'Click dropper to add ' + ft.name;
    }
  }

  /* ───────────────────────── Shared Environment: Studio Backdrop, Class 6 Table, Eye Dropper ───────────────────────── */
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

  function buildDropperBottle() {
    var root = new THREE.Group();

    // Classic laboratory glass eye dropper (ZERO text on dropper, ZERO idle bobbing)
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
    glassTube.renderOrder = 4;
    root.add(glassTube);

    var edgeGlassMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.18,
      metalness: 0.25,
      transparent: true,
      opacity: 0.55
    });
    var tipRim = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.006, 10, 20), edgeGlassMat);
    tipRim.rotation.x = Math.PI / 2;
    tipRim.position.y = -1.03;
    root.add(tipRim);

    var liqPts = [
      new THREE.Vector2(0.001, -0.96),
      new THREE.Vector2(0.022, -0.96),
      new THREE.Vector2(0.030, -0.68),
      new THREE.Vector2(0.056, -0.55),
      new THREE.Vector2(0.098, -0.45),
      new THREE.Vector2(0.110, -0.35),
      new THREE.Vector2(0.110,  0.18),
      new THREE.Vector2(0.001,  0.18)
    ];
    bottleLiquidMat = new THREE.MeshStandardMaterial({
      color: 0xe6f0f8,
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.86
    });
    var innerLiq = new THREE.Mesh(new THREE.LatheGeometry(liqPts, 28), bottleLiquidMat);
    innerLiq.renderOrder = 3;
    root.add(innerLiq);

    bottleMeniscusMat = new THREE.MeshStandardMaterial({
      color: 0xe6f0f8,
      roughness: 0.10,
      metalness: 0.06,
      transparent: true,
      opacity: 0.92
    });
    var liqTop = new THREE.Mesh(new THREE.CircleGeometry(0.110, 24), bottleMeniscusMat);
    liqTop.rotation.x = -Math.PI / 2;
    liqTop.position.y = 0.181;
    liqTop.renderOrder = 3;
    root.add(liqTop);

    // Black rubber squeeze bulb with 6 vertical grip ridges (pinches ONLY bulbGroup on click)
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
    var rubberMat = new THREE.MeshStandardMaterial({
      color: 0x181b20,
      roughness: 0.44,
      metalness: 0.10
    });
    var bulbMesh = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 32), rubberMat);
    bulbMesh.castShadow = true;
    bulbMesh.receiveShadow = true;
    bulbGroup.add(bulbMesh);

    var recessMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.136, 0.210, 28),
      new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.85, side: THREE.DoubleSide })
    );
    recessMesh.rotation.x = Math.PI / 2;
    recessMesh.position.y = -0.022;
    bulbGroup.add(recessMesh);

    var ridgeGeo = new THREE.CylinderGeometry(0.011, 0.013, 0.42, 8);
    for (var k = 0; k < 6; k++) {
      var ang = (k / 6) * Math.PI * 2;
      var ridge = new THREE.Mesh(ridgeGeo, rubberMat);
      ridge.position.set(Math.cos(ang) * 0.165, 0.34, Math.sin(ang) * 0.165);
      ridge.rotation.z = Math.cos(ang) * 0.06;
      ridge.rotation.x = -Math.sin(ang) * 0.06;
      bulbGroup.add(ridge);
    }

    bottleHighlightMat = new THREE.MeshBasicMaterial({
      color: 0xffc20e,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide
    });
    var glowRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 32), bottleHighlightMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.01;
    bulbGroup.add(glowRing);

    var hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.28, 2.42, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = 0.12;
    root.add(hitMesh);

    root.traverse(function (obj) { obj.userData.isBottle = true; });
    return root;
  }

  /* ───────────────────────── Tab 1 Apparatus: Porcelain Pad + Forearm Skin Bite + Remedy Jar ───────────────────────── */
  function buildAntApparatus(ceramicPair) {
    var g = new THREE.Group();

    // Clean porcelain pad using Nano Banana ceramic-albedo.jpg
    var padW = 4.15, padD = 2.35;
    var ceramicMat = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo,
      bumpMap: ceramicPair.bump,
      bumpScale: 0.004,
      roughness: 0.24,
      metalness: 0.06
    });
    var padBase = new THREE.Mesh(new THREE.BoxGeometry(padW, 0.12, padD), ceramicMat);
    padBase.position.set(ANT_BITE_X, 0.06, 0);
    padBase.castShadow = true;
    padBase.receiveShadow = true;
    g.add(padBase);

    var rimH = 0.04, rimT = 0.09;
    [
      { rw: padW, rd: rimT, x: ANT_BITE_X, z: padD / 2 - rimT / 2 },
      { rw: padW, rd: rimT, x: ANT_BITE_X, z: -padD / 2 + rimT / 2 },
      { rw: rimT, rd: padD - rimT * 2, x: ANT_BITE_X + padW / 2 - rimT / 2, z: 0 },
      { rw: rimT, rd: padD - rimT * 2, x: ANT_BITE_X - padW / 2 + rimT / 2, z: 0 }
    ].forEach(function (r) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(r.rw, rimH, r.rd), ceramicMat);
      m.position.set(r.x, 0.12 + rimH / 2, r.z);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });

    // Smooth 3D skin-tone forearm model resting cleanly on the porcelain pad
    skinCanvas = document.createElement('canvas');
    skinCanvas.width = 512; skinCanvas.height = 512;
    skinTex = new THREE.CanvasTexture(skinCanvas);
    setSRGB(skinTex);
    skinTex.anisotropy = 4;

    var skinMat = new THREE.MeshStandardMaterial({
      map: skinTex,
      roughness: 0.62,
      metalness: 0.02
    });
    var capSkinMat = new THREE.MeshStandardMaterial({
      color: 0xe6b28d,
      roughness: 0.64,
      metalness: 0.02
    });

    var armGroup = new THREE.Group();
    armGroup.position.set(ANT_BITE_X, 0.49, ANT_BITE_Z);
    g.add(armGroup);

    // Flattened organic forearm cylinder (top face sits at u = 0.25, v = 0.50 -> wider forearm at -X cuff, narrower wrist at +X)
    var armCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.47, 2.72, 42, 1, true), skinMat);
    armCyl.rotation.z = Math.PI / 2;
    armCyl.scale.set(0.64, 1.0, 1.08);
    armCyl.castShadow = true;
    armCyl.receiveShadow = true;
    armGroup.add(armCyl);

    // Soft rounded wrist cap (right end, x = +1.36)
    var wristCap = new THREE.Mesh(new THREE.SphereGeometry(0.47, 28, 20), capSkinMat);
    wristCap.position.set(1.36, 0, 0);
    wristCap.scale.set(0.55, 0.64, 1.08);
    wristCap.castShadow = true;
    armGroup.add(wristCap);

    // Crisp soft cotton sleeve cuff on left forearm end (x = -1.36) so forearm reads immediately
    var cuffMat = new THREE.MeshStandardMaterial({ color: 0xeef4fb, roughness: 0.82, metalness: 0.02 });
    var cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.56, 0.48, 36), cuffMat);
    cuff.rotation.z = Math.PI / 2;
    cuff.scale.set(0.65, 1.0, 1.11);
    cuff.position.set(-1.38, 0, 0);
    cuff.castShadow = true;
    cuff.receiveShadow = true;
    armGroup.add(cuff);

    // Subtle 3D raised ant-bite wheal dome centered on top of forearm
    biteBumpMat = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.48, metalness: 0.02 });
    biteBumpMesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), biteBumpMat);
    biteBumpMesh.position.set(0, 0.326, 0);
    armGroup.add(biteBumpMesh);

    // Small display remedy jar on the left side of the bench
    var jarGroup = new THREE.Group();
    jarGroup.position.set(-2.35, 0, 0.16);
    g.add(jarGroup);

    var jarGlassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.10,
      metalness: 0.10,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var jarBody = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.06, 36), jarGlassMat);
    jarBody.position.y = 0.53;
    jarBody.castShadow = true;
    jarBody.renderOrder = 3;
    jarGroup.add(jarBody);

    jarContentMat = new THREE.MeshStandardMaterial({
      color: 0xeef5fb,
      roughness: 0.35,
      metalness: 0.02
    });
    var jarFill = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.78, 32), jarContentMat);
    jarFill.position.y = 0.43;
    jarFill.renderOrder = 2;
    jarGroup.add(jarFill);

    var jarLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.54, 0.22, 32),
      new THREE.MeshStandardMaterial({ color: 0x002147, roughness: 0.36, metalness: 0.18 })
    );
    jarLid.position.y = 1.15;
    jarLid.castShadow = true;
    jarGroup.add(jarLid);

    jarLabelCanvas = document.createElement('canvas');
    jarLabelCanvas.width = 1024; jarLabelCanvas.height = 320;
    jarLabelTex = new THREE.CanvasTexture(jarLabelCanvas);
    setSRGB(jarLabelTex);
    jarLabelTex.anisotropy = 4;

    var jarDecal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.568, 0.568, 0.74, 36, 1, true),
      new THREE.MeshBasicMaterial({ map: jarLabelTex, transparent: true, depthWrite: false })
    );
    jarDecal.position.y = 0.52;
    jarDecal.rotation.y = -Math.PI * 0.5;
    jarDecal.renderOrder = 4;
    jarGroup.add(jarDecal);

    return g;
  }

  /* ───────────────────────── Tab 2 Apparatus: Wooden Planter + Soil + Live 3D Sprout + pH Stake ───────────────────────── */
  function buildSoilApparatus(woodPair) {
    var g = new THREE.Group();

    // Wooden planter box resting cleanly on y = 0
    var boxW = 3.65, boxH = 1.04, boxD = 2.35, wallT = 0.14;
    var planterWoodMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      bumpMap: woodPair.bump,
      bumpScale: 0.01,
      color: 0xc28a5c,
      roughness: 0.72,
      metalness: 0.03
    });
    var trimWoodMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      color: 0x9c663b,
      roughness: 0.68,
      metalness: 0.03
    });

    // Planter base floor
    var pFloor = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.10, boxD), trimWoodMat);
    pFloor.position.y = 0.05;
    pFloor.receiveShadow = true;
    g.add(pFloor);

    // 4 planter side walls
    [
      { w: boxW, h: boxH, d: wallT, x: 0, z: boxD / 2 - wallT / 2 },
      { w: boxW, h: boxH, d: wallT, x: 0, z: -boxD / 2 + wallT / 2 },
      { w: wallT, h: boxH, d: boxD - wallT * 2, x: boxW / 2 - wallT / 2, z: 0 },
      { w: wallT, h: boxH, d: boxD - wallT * 2, x: -boxW / 2 + wallT / 2, z: 0 }
    ].forEach(function (w) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w.w, w.h, w.d), planterWoodMat);
      m.position.set(w.x, w.h * 0.5, w.z);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });

    // Top bevelled rim around planter
    var rimT = 0.18, rimH = 0.08;
    [
      { w: boxW + 0.10, d: rimT, x: 0, z: boxD / 2 - wallT / 2 },
      { w: boxW + 0.10, d: rimT, x: 0, z: -boxD / 2 + wallT / 2 },
      { w: rimT, d: boxD + 0.10, x: boxW / 2 - wallT / 2, z: 0 },
      { w: rimT, d: boxD + 0.10, x: -boxW / 2 + wallT / 2, z: 0 }
    ].forEach(function (r) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(r.w, rimH, r.d), trimWoodMat);
      m.position.set(r.x, boxH + rimH * 0.5, r.z);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });

    // Textured dark soil surface inside planter (y = SOIL_TOP_Y)
    soilCanvas = document.createElement('canvas');
    soilCanvas.width = 512; soilCanvas.height = 512;
    soilTex = new THREE.CanvasTexture(soilCanvas);
    setSRGB(soilTex);
    soilTex.anisotropy = 4;

    var soilMesh = new THREE.Mesh(
      new THREE.BoxGeometry(boxW - wallT * 2, SOIL_TOP_Y - 0.08, boxD - wallT * 2),
      new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.96, metalness: 0.01 })
    );
    soilMesh.position.y = 0.08 + (SOIL_TOP_Y - 0.08) * 0.5;
    soilMesh.receiveShadow = true;
    g.add(soilMesh);

    // Cute 3D green leafy plant sprout in the center
    plantGroup = new THREE.Group();
    plantGroup.position.set(0.06, SOIL_TOP_Y, 0.02);
    g.add(plantGroup);

    plantMat = new THREE.MeshStandardMaterial({
      color: 0x6ea63a,
      roughness: 0.48,
      metalness: 0.04,
      side: THREE.DoubleSide
    });

    plantStemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.056, 0.95, 14), plantMat);
    plantStemMesh.position.y = 0.46;
    plantStemMesh.castShadow = true;
    plantGroup.add(plantStemMesh);

    // Sculpted botanical leaf shape (ExtrudeGeometry for crisp 3D volume)
    var leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.18, 0.10, 0.24, 0.34, 0.0, 0.54);
    leafShape.bezierCurveTo(-0.24, 0.34, -0.18, 0.10, 0, 0);
    var leafGeo = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2
    });
    leafGeo.translate(0, 0, -0.011);

    plantLeaves = [];
    [
      { y: 0.48, rotY: 0.35,  baseTilt: 0.92, scale: 0.88 },
      { y: 0.52, rotY: 3.45,  baseTilt: 0.92, scale: 0.88 },
      { y: 0.82, rotY: 1.85,  baseTilt: 0.72, scale: 1.05 },
      { y: 0.86, rotY: 5.00,  baseTilt: 0.72, scale: 1.05 }
    ].forEach(function (cfg) {
      var pivot = new THREE.Group();
      pivot.position.y = cfg.y;
      pivot.rotation.y = cfg.rotY;
      var leafMesh = new THREE.Mesh(leafGeo, plantMat);
      leafMesh.scale.setScalar(cfg.scale);
      leafMesh.rotation.x = cfg.baseTilt;
      leafMesh.castShadow = true;
      pivot.add(leafMesh);
      plantGroup.add(pivot);
      plantLeaves.push({ mesh: leafMesh, baseTilt: cfg.baseTilt });
    });

    // Small cheerful golden-green crown bud at top of sprout
    budMat = new THREE.MeshStandardMaterial({ color: 0xa3d95b, roughness: 0.36, metalness: 0.04 });
    plantBudMesh = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 14), budMat);
    plantBudMesh.position.y = 0.96;
    plantBudMesh.scale.set(0.9, 1.25, 0.9);
    plantBudMesh.castShadow = true;
    plantGroup.add(plantBudMesh);

    // Simple vertical 3D pH gauge stake planted beside the sprout
    var stakeGroup = new THREE.Group();
    stakeGroup.position.set(1.18, SOIL_TOP_Y, -0.28);
    stakeGroup.rotation.y = -0.18;
    g.add(stakeGroup);

    var post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.022, 0.44, 12),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.3 })
    );
    post.position.y = 0.16;
    stakeGroup.add(post);

    phStakeCanvas = document.createElement('canvas');
    phStakeCanvas.width = 256; phStakeCanvas.height = 512;
    phStakeTex = new THREE.CanvasTexture(phStakeCanvas);
    setSRGB(phStakeTex);
    phStakeTex.anisotropy = 4;

    var stakeSideMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.08 });
    var stakeFrontMat = new THREE.MeshStandardMaterial({ map: phStakeTex, roughness: 0.32, metalness: 0.04 });
    var stakeBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 1.12, 0.07),
      [stakeSideMat, stakeSideMat, stakeSideMat, stakeSideMat, stakeFrontMat, stakeSideMat]
    );
    stakeBoard.position.y = 0.78;
    stakeBoard.castShadow = true;
    stakeGroup.add(stakeBoard);

    return g;
  }

  /* ───────────────────────── Tab 3 Apparatus: Glass Effluent Tank + Smooth Gradient Liquid + 3D Fish ───────────────────────── */
  function buildStylizedFishBodyGeo() {
    // Smooth quad-lofted plump teardrop body matching reference 3D model (faces +X locally)
    var segU = 30;
    var segV = 24;
    var positions = [];
    var indices = [];

    for (var i = 0; i <= segU; i++) {
      // Slightly denser spacing near rounded nose cap for smooth shading
      var raw = i / segU;
      var t = Math.pow(raw, 1.15); // 0 at nose (+0.36), 1 at tail peduncle (-0.31)
      var x = 0.36 - t * 0.67;

      // Smooth teardrop envelope: plump rounded snout peaking at t=0.40, gracefully tapering to narrow tail stem
      var env;
      if (t <= 0.40) {
        var u = t / 0.40;
        env = Math.pow(Math.sin(u * Math.PI * 0.5), 0.72);
      } else {
        var s = (t - 0.40) / 0.60;
        env = 0.25 + 0.75 * (0.5 + 0.5 * Math.cos(Math.PI * Math.pow(s, 0.96)));
      }

      // Slight vertical centerline rise toward tail so belly curves smoothly upward
      var yCenter = -0.012 * Math.sin(t * Math.PI) + 0.012 * t;
      var ryTop = 0.225 * env;
      var ryBot = 0.195 * env;
      var rz    = 0.168 * env;

      for (var j = 0; j < segV; j++) {
        var theta = (j / segV) * Math.PI * 2;
        var st = Math.sin(theta);
        var ct = Math.cos(theta);
        var ry = st >= 0 ? ryTop : ryBot;

        // Subtle sculpted mouth crease near lower front snout
        var mouthIndent = 0;
        if (t > 0.025 && t < 0.13 && st < -0.15 && st > -0.58) {
          var mt = Math.sin(((t - 0.025) / 0.105) * Math.PI);
          var ma = Math.sin(((-st - 0.15) / 0.43) * Math.PI);
          mouthIndent = 0.012 * mt * ma;
        }

        var vx = x - mouthIndent * 0.45;
        var vy = yCenter + st * Math.max(0, ry - mouthIndent * 0.55);
        var vz = ct * Math.max(0, rz - mouthIndent * 0.30);
        positions.push(vx, vy, vz);
      }
    }

    // Outward-facing CCW winding (AB = +dtheta, AC = -X => AB x AC = outward normal)
    for (var i2 = 0; i2 < segU; i2++) {
      for (var j2 = 0; j2 < segV; j2++) {
        var jNext = (j2 + 1) % segV;
        var a = i2 * segV + j2;
        var b = i2 * segV + jNext;
        var c = (i2 + 1) * segV + j2;
        var d = (i2 + 1) * segV + jNext;
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  var sharedFishBodyGeo = null;
  var sharedFishDorsalGeo = null;
  var sharedFishTailGeo = null;
  var sharedFishPecGeo = null;

  function ensureFishGeometries() {
    if (sharedFishBodyGeo) return;
    sharedFishBodyGeo = buildStylizedFishBodyGeo();

    // Smooth swept-back rounded dorsal fin with 3D beveled pillow volume
    var dorsalShape = new THREE.Shape();
    dorsalShape.moveTo(0.10, 0.14);
    dorsalShape.bezierCurveTo(0.05, 0.25, -0.01, 0.34, -0.08, 0.34);
    dorsalShape.bezierCurveTo(-0.14, 0.34, -0.16, 0.24, -0.15, 0.10);
    dorsalShape.closePath();
    sharedFishDorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.020,
      bevelSize: 0.016,
      bevelSegments: 5,
      curveSegments: 16
    });
    sharedFishDorsalGeo.translate(0, 0, -0.009);

    // Smooth forked rounded caudal tail fin with soft 3D bevels (attached at tailPivot x = -0.27)
    var tailShape = new THREE.Shape();
    tailShape.moveTo(0.03, 0.045);
    tailShape.bezierCurveTo(-0.07, 0.12, -0.17, 0.26, -0.24, 0.24);
    tailShape.bezierCurveTo(-0.28, 0.22, -0.25, 0.12, -0.17, 0.02);
    tailShape.bezierCurveTo(-0.16, 0.0, -0.16, -0.02, -0.17, -0.03);
    tailShape.bezierCurveTo(-0.24, -0.12, -0.27, -0.20, -0.22, -0.21);
    tailShape.bezierCurveTo(-0.15, -0.22, -0.06, -0.10, 0.03, -0.042);
    tailShape.closePath();
    sharedFishTailGeo = new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.016,
      bevelSegments: 5,
      curveSegments: 18
    });
    sharedFishTailGeo.translate(0, 0, -0.009);

    // Cute small rounded teardrop pectoral side fin
    var pecShape = new THREE.Shape();
    pecShape.moveTo(0.0, 0.0);
    pecShape.bezierCurveTo(-0.03, 0.045, -0.13, 0.045, -0.16, 0.0);
    pecShape.bezierCurveTo(-0.13, -0.055, -0.03, -0.045, 0.0, 0.0);
    sharedFishPecGeo = new THREE.ExtrudeGeometry(pecShape, {
      depth: 0.010,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.010,
      bevelSegments: 4,
      curveSegments: 14
    });
    sharedFishPecGeo.translate(0, 0, -0.005);
  }

  function buildFish(bodyHex, finHex, scale) {
    ensureFishGeometries();
    var root = new THREE.Group();

    // Smooth matte-satin stylized clay/toy shader matching the reference 3D model
    var bodyMat = new THREE.MeshStandardMaterial({
      color: bodyHex,
      roughness: 0.36,
      metalness: 0.04
    });
    var finMat = new THREE.MeshStandardMaterial({
      color: finHex || bodyHex,
      roughness: 0.38,
      metalness: 0.04
    });
    var eyeMat = new THREE.MeshStandardMaterial({
      color: 0x3b4454,
      roughness: 0.14,
      metalness: 0.08
    });
    var mouthMat = new THREE.MeshStandardMaterial({
      color: bodyHex,
      roughness: 0.55,
      metalness: 0.02
    });
    mouthMat.color.multiplyScalar(0.74);

    // 1. Sculpted plump teardrop body
    var body = new THREE.Mesh(sharedFishBodyGeo, bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    root.add(body);

    // 2. Seamless smooth rounded dorsal fin
    var dorsal = new THREE.Mesh(sharedFishDorsalGeo, finMat);
    dorsal.castShadow = true;
    root.add(dorsal);

    // 3. Seamless forked rounded caudal tail fin on animated pivot with hidden bridge cap
    var tailPivot = new THREE.Group();
    tailPivot.position.set(-0.27, 0.008, 0);
    root.add(tailPivot);

    var peduncleCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), bodyMat);
    peduncleCap.scale.set(1.25, 1.0, 0.72);
    tailPivot.add(peduncleCap);

    var tailMesh = new THREE.Mesh(sharedFishTailGeo, finMat);
    tailMesh.castShadow = true;
    tailPivot.add(tailMesh);

    // 4. Pair of cute rounded pectoral side fins anchored cleanly into sides
    var pecFins = [];
    [-1, 1].forEach(function (side) {
      var pecPivot = new THREE.Group();
      pecPivot.position.set(0.08, -0.055, side * 0.150);
      pecPivot.rotation.y = side * 0.36;
      pecPivot.rotation.z = -0.22;
      pecPivot.rotation.x = side * 0.20;
      var pecMesh = new THREE.Mesh(sharedFishPecGeo, finMat);
      pecMesh.castShadow = true;
      pecPivot.add(pecMesh);
      root.add(pecPivot);
      pecFins.push({ pivot: pecPivot, side: side });
    });

    // 5. Cute glossy dark round button eyes flush on both cheeks (surface at x=0.19 is z≈±0.148)
    var eyeGeo = new THREE.SphereGeometry(0.042, 18, 16);
    var glintGeo = new THREE.SphereGeometry(0.010, 10, 8);
    var glintMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    [-1, 1].forEach(function (side) {
      var eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(0.190, -0.005, side * 0.142);
      eye.scale.set(1.0, 1.04, 0.55);
      eye.rotation.y = side * 0.40;
      root.add(eye);

      var glint = new THREE.Mesh(glintGeo, glintMat);
      glint.position.set(0.202, 0.011, side * 0.161);
      root.add(glint);
    });

    // 6. Subtle sculpted smile/mouth line hugging the exact snout surface
    var mouthCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.295, -0.042, -0.071),
      new THREE.Vector3(0.328, -0.044, -0.040),
      new THREE.Vector3(0.344, -0.036,  0.0),
      new THREE.Vector3(0.328, -0.044,  0.040),
      new THREE.Vector3(0.295, -0.042,  0.071)
    ]);
    var mouthLine = new THREE.Mesh(new THREE.TubeGeometry(mouthCurve, 16, 0.005, 8, false), mouthMat);
    root.add(mouthLine);

    root.scale.setScalar(scale);
    return { root: root, tail: tailPivot, pecs: pecFins };
  }

  function buildFactoryApparatus() {
    var g = new THREE.Group();

    var tankW = 4.2, tankH = 1.82, tankD = 2.1;

    // Sleek dark slate tank base frame resting cleanly on bench (y = 0)
    var frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.25 });
    var basePad = new THREE.Mesh(new THREE.BoxGeometry(tankW + 0.14, 0.12, tankD + 0.14), frameMat);
    basePad.position.y = 0.06;
    basePad.castShadow = true;
    basePad.receiveShadow = true;
    g.add(basePad);

    // 4 slim vertical corner posts + top perimeter rim so rectangular glass tank reads cleanly
    var postGeo = new THREE.BoxGeometry(0.06, tankH, 0.06);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
      var post = new THREE.Mesh(postGeo, frameMat);
      post.position.set(c[0] * (tankW / 2), 0.12 + tankH * 0.5, c[1] * (tankD / 2));
      g.add(post);
    });
    [
      { w: tankW + 0.06, d: 0.06, x: 0, z: tankD / 2 },
      { w: tankW + 0.06, d: 0.06, x: 0, z: -tankD / 2 },
      { w: 0.06, d: tankD + 0.06, x: tankW / 2, z: 0 },
      { w: 0.06, d: tankD + 0.06, x: -tankW / 2, z: 0 }
    ].forEach(function (r) {
      var rim = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.05, r.d), frameMat);
      rim.position.set(r.x, 0.12 + tankH, r.z);
      g.add(rim);
    });

    // Subtle pebble bed at bottom of tank
    var bed = new THREE.Mesh(
      new THREE.BoxGeometry(tankW - 0.12, 0.06, tankD - 0.12),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9, metalness: 0.02 })
    );
    bed.position.y = 0.15;
    bed.receiveShadow = true;
    g.add(bed);

    // 2 cute stylized 3D fish inside the tank (soft lavender & sky-blue matching reference)
    fishList = [];
    var f1 = buildFish(0xa397ee, 0x9b8ee8, 0.94);
    var f2 = buildFish(0x88c7f2, 0x7cbde9, 0.74);
    g.add(f1.root);
    g.add(f2.root);
    fishList.push({
      root: f1.root, tail: f1.tail, pecs: f1.pecs, phase: 0.0,
      rx: 1.28, rz: 0.48, baseY: 0.84, speedMul: 1.0, dir: 1
    });
    fishList.push({
      root: f2.root, tail: f2.tail, pecs: f2.pecs, phase: 2.6,
      rx: 1.06, rz: 0.42, baseY: 0.56, speedMul: 1.22, dir: -1
    });

    // Liquid body inside tank (y = 0.18 .. TANK_LIQ_Y = 1.44) with smooth vertical linear gradient
    var liqH = TANK_LIQ_Y - 0.18;
    tankLiqCanvas = document.createElement('canvas');
    tankLiqCanvas.width = 64; tankLiqCanvas.height = 256;
    tankLiqTex = new THREE.CanvasTexture(tankLiqCanvas);
    setSRGB(tankLiqTex);

    tankLiqMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tankLiqTex,
      roughness: 0.12,
      metalness: 0.04,
      transparent: true,
      opacity: 0.54,
      depthWrite: false
    });
    var emptyMat = new THREE.MeshBasicMaterial({ visible: false });
    var liqMesh = new THREE.Mesh(
      new THREE.BoxGeometry(tankW - 0.10, liqH, tankD - 0.10),
      [tankLiqMat, tankLiqMat, emptyMat, tankLiqMat, tankLiqMat, tankLiqMat]
    );
    liqMesh.position.y = 0.18 + liqH * 0.5;
    liqMesh.renderOrder = 2;
    g.add(liqMesh);

    // Top meniscus plane with smooth radial gradient
    tankMenCanvas = document.createElement('canvas');
    tankMenCanvas.width = 256; tankMenCanvas.height = 128;
    tankMenTex = new THREE.CanvasTexture(tankMenCanvas);
    setSRGB(tankMenTex);

    tankMenMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tankMenTex,
      roughness: 0.08,
      metalness: 0.06,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    var meniscus = new THREE.Mesh(new THREE.PlaneGeometry(tankW - 0.10, tankD - 0.10), tankMenMat);
    meniscus.rotation.x = -Math.PI / 2;
    meniscus.position.y = TANK_LIQ_Y;
    meniscus.renderOrder = 3;
    g.add(meniscus);

    // Expanding surface ripple ring when treatment drops splash into tank
    tankRippleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    tankRippleMesh = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.13, 32), tankRippleMat);
    tankRippleMesh.rotation.x = -Math.PI / 2;
    tankRippleMesh.position.y = TANK_LIQ_Y + 0.012;
    tankRippleMesh.renderOrder = 5;
    g.add(tankRippleMesh);

    // Clear glass rectangular outer walls
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var glassBox = new THREE.Mesh(
      new THREE.BoxGeometry(tankW, tankH, tankD),
      [glassMat, glassMat, emptyMat, emptyMat, glassMat, glassMat]
    );
    glassBox.position.y = 0.12 + tankH * 0.5;
    glassBox.renderOrder = 4;
    g.add(glassBox);

    // Front glass markings + live pH status decal
    tankLabelCanvas = document.createElement('canvas');
    tankLabelCanvas.width = 1024; tankLabelCanvas.height = 448;
    tankLabelTex = new THREE.CanvasTexture(tankLabelCanvas);
    setSRGB(tankLabelTex);
    tankLabelTex.anisotropy = 4;

    var frontDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(tankW - 0.08, tankH - 0.08),
      new THREE.MeshBasicMaterial({ map: tankLabelTex, transparent: true, depthWrite: false })
    );
    frontDecal.position.set(0, 0.12 + tankH * 0.5, tankD * 0.5 + 0.008);
    frontDecal.renderOrder = 5;
    g.add(frontDecal);

    return g;
  }

  /* ───────────────────────── Droplet Spawning & Disposal ───────────────────────── */
  function spawnDroplet(x, startY, z, targetY, hexCol, onHit) {
    if (!sharedDropGeo) sharedDropGeo = new THREE.SphereGeometry(0.052, 14, 14);
    var mat = new THREE.MeshStandardMaterial({
      color: hexCol,
      roughness: 0.12,
      metalness: 0.04,
      transparent: true,
      opacity: 0.90
    });
    var m = new THREE.Mesh(sharedDropGeo, mat);
    m.scale.set(0.85, 1.35, 0.85);
    m.position.set(x, startY, z);
    m.castShadow = true;
    scene.add(m);
    activeDrops.push({ mesh: m, mat: mat, x: x, y: startY, z: z, vy: -1.1, targetY: targetY, onHit: onHit });
  }

  function clearActiveDrops() {
    activeDrops.forEach(function (d) {
      scene.remove(d.mesh);
      d.mat.dispose();
    });
    activeDrops = [];
  }

  function releaseDrops() {
    if (anim.busy) return;
    anim.busy = true;
    anim.tab = activeTab;
    anim.t = 0;
    anim.dropsFired = 0;

    if (activeTab === 'ant') {
      var stAnt = state.ant;
      var rem = ANT_REMEDIES[stAnt.remedy];
      stAnt.sheenHex = rem.sheenHex;
      stAnt.mix = 0;
    } else if (activeTab === 'soil') {
      var stSoil = state.soil;
      var tr = SOIL_TREATS[stSoil.treat];
      stSoil.dampHex = tr.dropHex;
      stSoil.mix = 0;
    } else {
      var stFac = state.factory;
      var ftr = FAC_TREATS[stFac.treat];
      stFac.startHex = '#d93848';
      stFac.targetHex = ftr.targetHex;
      stFac.mix = 0;
      stFac.ph = 2.5;
      stFac.targetPh = 2.5;
      stFac.safe = 0;
      stFac.targetSafe = 0;
      paintTankLiquid(stFac.startHex, stFac.targetHex, 0);
      paintTankFrontLabel(2.5);
    }
  }

  function applyTabOutcome(tabKey) {
    if (tabKey === 'ant') {
      var stAnt = state.ant;
      var rem = ANT_REMEDIES[stAnt.remedy];
      stAnt.tested = true;
      stAnt.targetPh = rem.targetPh;
      stAnt.targetIrritation = rem.targetIrritation;
      stAnt.sheen = 0.95;
      stAnt.testedKeys[stAnt.remedy] = true;

      var existsA = stAnt.log.some(function (r) { return r.key === stAnt.remedy; });
      if (!existsA) {
        stAnt.log.unshift({ key: stAnt.remedy, col1: rem.name, col2: rem.short });
        if (stAnt.log.length > 4) stAnt.log.pop();
      }
      updatePanelUI('ant');
    } else if (tabKey === 'soil') {
      var stSoil = state.soil;
      var sr = soilResult(stSoil.cond, stSoil.treat);
      stSoil.tested = true;
      stSoil.targetPh = sr.targetPh;
      stSoil.targetHealth = sr.health;
      stSoil.damp = 1.0;
      if (sr.cls === 'ok') stSoil.solvedConds[stSoil.cond] = true;

      var logKey = stSoil.cond + ':' + stSoil.treat;
      var existsS = stSoil.log.some(function (r) { return r.key === logKey; });
      if (!existsS) {
        stSoil.log.unshift({
          key: logKey,
          col1: (stSoil.cond === 'acidic' ? 'Acidic' : 'Basic') + ' + ' + SOIL_TREATS[stSoil.treat].name.split(' (')[0],
          col2: sr.short
        });
        if (stSoil.log.length > 5) stSoil.log.pop();
      }
      updatePanelUI('soil');
    } else {
      var stFac = state.factory;
      var ftr = FAC_TREATS[stFac.treat];
      stFac.tested = true;
      stFac.targetPh = ftr.targetPh;
      stFac.targetSafe = ftr.targetSafe;
      stFac.testedKeys[stFac.treat] = true;

      var existsF = stFac.log.some(function (r) { return r.key === stFac.treat; });
      if (!existsF) {
        stFac.log.unshift({ key: stFac.treat, col1: ftr.name, col2: ftr.short });
        if (stFac.log.length > 4) stFac.log.pop();
      }
      updatePanelUI('factory');
    }
  }

  /* ───────────────────────── Right-Panel UI Sync ───────────────────────── */
  function renderLogTable(logArr, h1, h2, emptyMsg) {
    if (!logArr.length) return '<span class="sub">' + emptyMsg + '</span>';
    var rows = logArr.map(function (r) {
      return '<tr><td>' + r.col1 + '</td><td><b>' + r.col2 + '</b></td></tr>';
    }).join('');
    return '<table><thead><tr><th>' + h1 + '</th><th>' + h2 + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function updatePanelUI(tabKey) {
    if (tabKey === 'ant') {
      var stAnt = state.ant;
      var rem = ANT_REMEDIES[stAnt.remedy];
      LAB.$('ant-cur-remedy').textContent = stAnt.tested ? rem.name : (rem.name + ' — ready');
      var phEl = LAB.$('ant-ph');
      var resEl = LAB.$('ant-result');
      if (stAnt.tested) {
        var phTxt = rem.targetPh.toFixed(1);
        phEl.textContent = 'pH ' + phTxt + (rem.targetPh === 7.0 ? ' (Neutral)' : ' (Acidic)');
        phEl.className = rem.cls;
        resEl.textContent = rem.status;
        resEl.className = rem.cls;
        LAB.$('ant-explain').innerHTML = rem.note;
      } else {
        phEl.textContent = 'pH 3.5 (Acidic)';
        phEl.className = 'pos';
        resEl.textContent = 'Irritated — apply remedy';
        resEl.className = 'pos';
        LAB.$('ant-explain').innerHTML = 'When an ant bites, it injects acidic <b>formic acid</b> into the skin (pH 3.5), causing redness and stinging. Click the 3D dropper loaded with <b>' + rem.name.toLowerCase() + '</b> to see if it neutralises the acid!';
      }
      LAB.$('ant-table').innerHTML = renderLogTable(stAnt.log, 'Remedy tried', 'Outcome', 'No remedies tested yet.');
      var testedCount = Object.keys(stAnt.testedKeys).length;
      LAB.steps('ant-steps', testedCount >= 2 ? 3 : (stAnt.tested ? 2 : 1));

    } else if (tabKey === 'soil') {
      var stSoil = state.soil;
      var cond = SOIL_CONDS[stSoil.cond];
      var tr = SOIL_TREATS[stSoil.treat];
      var sr = soilResult(stSoil.cond, stSoil.treat);

      LAB.$('soil-initial').textContent = cond.name;
      LAB.$('soil-cur-treat').textContent = stSoil.tested ? tr.name : (tr.name + ' — ready');
      var sPhEl = LAB.$('soil-ph');
      var sResEl = LAB.$('soil-result');
      if (stSoil.tested) {
        var tag = sr.targetPh === 7.0 ? 'Neutral' : (sr.targetPh < 7 ? 'Acidic' : 'Basic');
        sPhEl.textContent = 'pH ' + sr.targetPh.toFixed(1) + ' (' + tag + ')';
        sPhEl.className = sr.cls;
        sResEl.textContent = sr.status;
        sResEl.className = sr.cls;
        LAB.$('soil-explain').innerHTML = sr.note;
      } else {
        sPhEl.textContent = 'pH ' + cond.ph.toFixed(1) + ' (' + cond.label + ')';
        sPhEl.className = cond.cls;
        sResEl.textContent = 'Stressed — treat soil';
        sResEl.className = cond.cls;
        LAB.$('soil-explain').innerHTML = 'Crops do not grow well when farm soil is too acidic or too basic. Right now the planter soil is <b>' + cond.name.toLowerCase() + '</b>. Click the 3D dropper to add <b>' + tr.name.toLowerCase() + '</b>!';
      }
      LAB.$('soil-table').innerHTML = renderLogTable(stSoil.log, 'Soil + Treatment', 'Result', 'No soil treatments tested yet.');
      var solvedCount = Object.keys(stSoil.solvedConds).length;
      LAB.steps('soil-steps', solvedCount >= 2 ? 3 : (stSoil.tested ? 2 : 1));

    } else {
      var stFac = state.factory;
      var ftr = FAC_TREATS[stFac.treat];
      LAB.$('fac-cur-treat').textContent = stFac.tested ? ftr.name : (ftr.name + ' — ready');
      var fPhEl = LAB.$('fac-ph');
      var fResEl = LAB.$('fac-result');
      if (stFac.tested) {
        fPhEl.textContent = 'pH ' + ftr.targetPh.toFixed(1) + (ftr.targetPh === 7.0 ? ' (Neutral)' : ' (Acidic)');
        fPhEl.className = ftr.cls;
        fResEl.textContent = ftr.status;
        fResEl.className = ftr.cls;
        LAB.$('fac-explain').innerHTML = ftr.note;
      } else {
        fPhEl.textContent = 'pH 2.5 (Acidic)';
        fPhEl.className = 'pos';
        fResEl.textContent = 'Unsafe — acidic waste';
        fResEl.className = 'pos';
        LAB.$('fac-explain').innerHTML = 'Many factories release <b>acidic liquid waste</b> (pH 2.5) that can harm fish and aquatic plants if discharged untreated. Click the 3D dropper to test <b>' + ftr.name.toLowerCase() + '</b> in the effluent tank!';
      }
      LAB.$('fac-table').innerHTML = renderLogTable(stFac.log, 'Treatment', 'Tank status', 'No effluent treatments tested yet.');
      var fCount = Object.keys(stFac.testedKeys).length;
      LAB.steps('fac-steps', fCount >= 2 ? 3 : (stFac.tested ? 2 : 1));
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

  function hitTestsBottle(clientX, clientY) {
    if (!canvas3d || !camera || !bottleGroup) return false;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObject(bottleGroup, true).length > 0;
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

    // Studio lighting rig
    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 0.92));

    var keyLight = new THREE.DirectionalLight(0xfffaf2, 1.05);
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

    // Load Nano Banana PBR textures (with immediate procedural fallbacks)
    var woodPair    = loadTexturePair('textures/wood-albedo.jpg',    makeFallbackWood,    1, 1);
    var ceramicPair = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    var wallPair    = loadTexturePair('textures/wall-albedo.jpg',    makeFallbackWall,    4, 2);

    // Build shared studio backdrop + Class 6 wooden lab bench + eye dropper
    scene.add(buildStudioBackdrop(wallPair));
    scene.add(buildWoodenTable(woodPair));

    bottleGroup = buildDropperBottle();
    scene.add(bottleGroup);

    // Build 3 tabletop scenes
    antGroup     = buildAntApparatus(ceramicPair);
    soilGroup    = buildSoilApparatus(woodPair);
    factoryGroup = buildFactoryApparatus();
    scene.add(antGroup);
    scene.add(soilGroup);
    scene.add(factoryGroup);

    // Initial texture paint
    paintSkinTexture();
    paintRemedyJarLabel();
    paintSoilTexture();
    paintPhStake(state.soil.ph);
    paintTankLiquid(state.factory.startHex, state.factory.targetHex, 0);
    paintTankFrontLabel(state.factory.ph);
    syncDropperAppearance();

    // Pointer listeners: click anywhere on dropper -> release drops; drag -> orbit; wheel/pinch -> zoom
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
      pointerMode = hitTestsBottle(ev.clientX, ev.clientY) ? 'bottleCandidate' : 'orbit';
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
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 4.8, 13.8);
          pinchDist0 = d;
        }
        return;
      }
      if (pointerMode === 'bottleCandidate') {
        if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) >= 8) {
          pointerMode = 'orbit';
        }
      }
      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX;
        lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.15, 1.15);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0068,  0.38, 1.38);
      } else if (!pointerMode) {
        hoveredBottle = hitTestsBottle(ev.clientX, ev.clientY);
        canvas3d.style.cursor = hoveredBottle ? 'pointer' : 'grab';
      }
    });

    function endPtr(ev) {
      var wasBottleClick = pointerMode === 'bottleCandidate' &&
        Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) < 8;
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;
      if (wasBottleClick) releaseDrops();
    }
    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoveredBottle = false; canvas3d.style.cursor = 'grab'; }
    });

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 4.8, 13.8);
    }, { passive: false });

    LAB.$('btn-reset-view').addEventListener('click', resetCamera);

    if (window.ResizeObserver) new ResizeObserver(resize3D).observe(canvas3d);
    else window.addEventListener('resize', resize3D);
    resize3D();
    updateCamera(1);
  }

  /* ───────────────────────── Per-Frame Animation & Physics ───────────────────────── */
  function step3D(dt) {
    if (!initialized3D || !renderer) return;
    simTime += dt;

    var home = dropperHomeForTab(activeTab);

    // Dropper squeeze & 3-droplet burst sequence
    if (anim.busy) {
      anim.t += dt;
      anim.squeeze = Math.sin(Math.min(1, anim.t / 0.48) * Math.PI);

      var dropHex = '#e6f0f8';
      var tgtY = ANT_BITE_Y;
      if (anim.tab === 'ant') {
        dropHex = ANT_REMEDIES[state.ant.remedy].dropHex;
        tgtY = ANT_BITE_Y;
      } else if (anim.tab === 'soil') {
        dropHex = SOIL_TREATS[state.soil.treat].dropHex;
        tgtY = SOIL_TOP_Y;
      } else {
        dropHex = FAC_TREATS[state.factory.treat].dropHex;
        tgtY = TANK_LIQ_Y;
      }

      if (anim.dropsFired === 0 && anim.t >= 0.08) {
        anim.dropsFired = 1;
        spawnDroplet(home.x, home.y - DROPPER_TIP_OFFSET, home.z, tgtY, dropHex, function () {
          if (anim.tab === 'factory') {
            anim.rippleT = 0;
            state.factory.mix = Math.max(state.factory.mix, 0.08);
          } else if (anim.tab === 'soil') {
            state.soil.damp = Math.max(state.soil.damp, 0.35);
            paintSoilTexture();
          } else if (anim.tab === 'ant') {
            state.ant.sheen = Math.max(state.ant.sheen, 0.45);
            paintSkinTexture();
          }
        });
      } else if (anim.dropsFired === 1 && anim.t >= 0.21) {
        anim.dropsFired = 2;
        spawnDroplet(home.x, home.y - DROPPER_TIP_OFFSET, home.z, tgtY, dropHex, function () {
          if (anim.tab === 'factory') anim.rippleT = 0;
        });
      } else if (anim.dropsFired === 2 && anim.t >= 0.34) {
        anim.dropsFired = 3;
        spawnDroplet(home.x, home.y - DROPPER_TIP_OFFSET, home.z, tgtY, dropHex, function () {
          if (anim.tab === 'factory') anim.rippleT = 0;
          applyTabOutcome(anim.tab);
        });
      }

      if (anim.t >= 0.62) {
        anim.squeeze = 0;
        anim.busy = false;
      }
    } else {
      anim.squeeze += (0 - anim.squeeze) * Math.min(1, dt * 12);
    }

    // Update falling 3D droplets & dispose materials on hit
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

    // Tab 1 (Ant Bite) smooth redness fade / sheen absorption
    if (activeTab === 'ant') {
      var stA = state.ant;
      var dirtySkin = false;
      if (Math.abs(stA.irritation - stA.targetIrritation) > 0.004) {
        stA.irritation += (stA.targetIrritation - stA.irritation) * Math.min(1, dt * 2.4);
        dirtySkin = true;
      }
      if (stA.sheen > 0.01) {
        stA.sheen = Math.max(0, stA.sheen - dt * 0.24);
        dirtySkin = true;
      }
      if (dirtySkin) paintSkinTexture();
    }

    // Tab 2 (Farm Soil) smooth pH gauge, sprout growth & leaf perkiness animation
    if (activeTab === 'soil') {
      var stS = state.soil;
      if (Math.abs(stS.ph - stS.targetPh) > 0.02) {
        stS.ph += (stS.targetPh - stS.ph) * Math.min(1, dt * 2.8);
        paintPhStake(stS.ph);
      } else if (stS.ph !== stS.targetPh) {
        stS.ph = stS.targetPh;
        paintPhStake(stS.ph);
      }
      if (Math.abs(stS.health - stS.targetHealth) > 0.004) {
        stS.health += (stS.targetHealth - stS.health) * Math.min(1, dt * 2.4);
        paintSoilTexture();
      }
      var hVal = stS.health; // -0.4 .. 0 .. +1.0
      var pScale = 0.78 + hVal * 0.44;
      plantGroup.scale.set(pScale, pScale, pScale);
      // Gentle living sway when healthy, slight droop lean when stressed
      var sway = Math.sin(simTime * (1.8 + Math.max(0, hVal) * 0.9)) * (0.02 + Math.max(0, hVal) * 0.025);
      plantGroup.rotation.z = sway + (hVal < 0 ? hVal * 0.28 : 0);

      // Leaf tilt perks upward as soil reaches neutral pH 7.0, droops downward when over-acidic/basic
      plantLeaves.forEach(function (lf) {
        lf.mesh.rotation.x = lf.baseTilt - hVal * 0.34;
      });
      var leafRgb = hVal >= 0
        ? lerpColor('#8ca642', '#1ea34a', hVal)
        : lerpColor('#8ca642', '#a89432', -hVal / 0.4);
      plantMat.color.setRGB(leafRgb.r / 255, leafRgb.g / 255, leafRgb.b / 255);

      var budScale = 0.75 + Math.max(0, hVal) * 0.65;
      plantBudMesh.scale.set(0.9 * budScale, 1.2 * budScale, 0.9 * budScale);
      var budRgb = lerpColor('#b5c768', '#facc15', Math.max(0, hVal));
      budMat.color.setRGB(budRgb.r / 255, budRgb.g / 255, budRgb.b / 255);
    }

    // Tab 3 (Factory Waste) smooth vertical tank gradient, meniscus ripples & 3D fish swimming
    if (activeTab === 'factory') {
      var stF = state.factory;
      if (stF.mix > 0 && stF.mix < 1) {
        stF.mix = Math.min(1, stF.mix + dt * 0.92);
        paintTankLiquid(stF.startHex, stF.targetHex, stF.mix);
        tankLiqMat.opacity = 0.54 - 0.14 * stF.mix * Math.max(0, stF.targetSafe);
      }
      if (Math.abs(stF.ph - stF.targetPh) > 0.02) {
        stF.ph += (stF.targetPh - stF.ph) * Math.min(1, dt * 2.4);
        paintTankFrontLabel(stF.ph);
      } else if (stF.ph !== stF.targetPh) {
        stF.ph = stF.targetPh;
        paintTankFrontLabel(stF.ph);
      }
      if (Math.abs(stF.safe - stF.targetSafe) > 0.005) {
        stF.safe += (stF.targetSafe - stF.safe) * Math.min(1, dt * 2.2);
      }

      // Surface ripple ring on droplet splash
      if (anim.rippleT >= 0) {
        anim.rippleT += dt * 2.0;
        if (anim.rippleT >= 1) {
          anim.rippleT = -1;
          tankRippleMat.opacity = 0;
        } else {
          var rsc = 0.6 + anim.rippleT * 7.5;
          tankRippleMesh.scale.set(rsc, rsc, 1);
          tankRippleMat.opacity = (1 - anim.rippleT) * 0.62;
        }
      }

      // Fish behaviour: cautious & sluggish near side when acidic; brisk smooth swimming when neutralised
      var comfort = LAB.clamp(stF.safe, 0, 1);
      fishList.forEach(function (f, idx) {
        var speed = (0.32 + comfort * 1.45) * f.speedMul;
        f.phase += dt * speed * f.dir;

        // When acidic (comfort = 0), fish hover cautiously near right corner; when safe (comfort = 1), swim wide tank ellipse
        var cx = (1 - comfort) * (idx === 0 ? 1.15 : 0.85);
        var radX = 0.24 + comfort * (f.rx - 0.24);
        var radZ = 0.12 + comfort * (f.rz - 0.12);

        var x = cx + Math.cos(f.phase) * radX;
        var z = Math.sin(f.phase) * radZ;
        var y = f.baseY + Math.sin(f.phase * 2.0) * (0.03 + comfort * 0.09);

        var vx = -Math.sin(f.phase) * radX * f.dir;
        var vz =  Math.cos(f.phase) * radZ * f.dir;

        f.root.position.set(x, y, z);
        f.root.rotation.y = Math.atan2(-vz, vx);
        // Slight stressed downward nose tilt when acidic, buoyant level swimming when safe
        f.root.rotation.z = -(1 - comfort) * 0.22 + Math.cos(f.phase * 2.0) * comfort * 0.06;
        f.tail.rotation.y = Math.sin(simTime * (4.2 + comfort * 9.5) + idx * 2.1) * (0.18 + comfort * 0.34);
        if (f.pecs) {
          var pecWave = Math.sin(simTime * (3.6 + comfort * 7.2) + idx * 1.7) * (0.12 + comfort * 0.24);
          f.pecs.forEach(function (p) {
            p.pivot.rotation.y = p.side * (0.36 + pecWave);
          });
        }
      });
    }

    // Steady 3D eye dropper (ZERO idle bobbing: bobY = 0), pinch ONLY bulbGroup on squeeze
    bottleGroup.position.set(home.x, home.y, home.z);
    var sq = anim.squeeze;
    if (bulbGroup) bulbGroup.scale.set(1 - sq * 0.24, 1 + sq * 0.04, 1 - sq * 0.24);
    var targetGlow = hoveredBottle && !anim.busy ? 0.62 : 0.0;
    bottleHighlightMat.opacity += (targetGlow - bottleHighlightMat.opacity) * Math.min(1, dt * 12);

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  /* ───────────────────────── Tab Switching & Shared Stage Reparenting ───────────────────────── */
  function activateTab(tabKey) {
    init3DOnce();
    activeTab = tabKey;

    clearActiveDrops();
    anim.busy = false;
    anim.squeeze = 0;
    anim.rippleT = -1;
    if (tankRippleMat) tankRippleMat.opacity = 0;

    var stage = LAB.$('stage-' + tabKey);
    if (stage && canvas3d.parentNode !== stage) {
      stage.insertBefore(canvas3d, stage.firstChild);
      stage.appendChild(chipEl);
      stage.appendChild(toolsEl);
    }

    antGroup.visible     = (tabKey === 'ant');
    soilGroup.visible    = (tabKey === 'soil');
    factoryGroup.visible = (tabKey === 'factory');

    var home = dropperHomeForTab(tabKey);
    bottleGroup.position.set(home.x, home.y, home.z);

    syncDropperAppearance();
    if (tabKey === 'ant') {
      paintSkinTexture();
      paintRemedyJarLabel();
    } else if (tabKey === 'soil') {
      paintSoilTexture();
      paintPhStake(state.soil.ph);
    } else {
      paintTankLiquid(state.factory.startHex, state.factory.targetHex, state.factory.mix);
      paintTankFrontLabel(state.factory.ph);
    }
    updatePanelUI(tabKey);
    resize3D();
  }

  /* ───────────────────────── Per-Tab Control Wiring ───────────────────────── */
  function resetAntState(clearLog) {
    var st = state.ant;
    st.tested = false;
    st.ph = 3.5;
    st.targetPh = 3.5;
    st.irritation = 1.0;
    st.targetIrritation = 1.0;
    st.sheen = 0;
    if (clearLog) { st.testedKeys = {}; st.log = []; }
    clearActiveDrops();
    anim.busy = false;
    paintSkinTexture();
    paintRemedyJarLabel();
    syncDropperAppearance();
    updatePanelUI('ant');
  }

  function resetSoilState(clearLog) {
    var st = state.soil;
    var cond = SOIL_CONDS[st.cond];
    st.tested = false;
    st.ph = cond.ph;
    st.targetPh = cond.ph;
    st.health = 0.0;
    st.targetHealth = 0.0;
    st.damp = 0.0;
    if (clearLog) { st.solvedConds = {}; st.log = []; }
    clearActiveDrops();
    anim.busy = false;
    lastStakePh = -1;
    paintSoilTexture();
    paintPhStake(st.ph);
    syncDropperAppearance();
    updatePanelUI('soil');
  }

  function resetFactoryState(clearLog) {
    var st = state.factory;
    st.tested = false;
    st.ph = 2.5;
    st.targetPh = 2.5;
    st.startHex = '#d93848';
    st.targetHex = '#d93848';
    st.mix = 0;
    st.safe = 0.0;
    st.targetSafe = 0.0;
    if (clearLog) { st.testedKeys = {}; st.log = []; }
    clearActiveDrops();
    anim.busy = false;
    anim.rippleT = -1;
    if (tankRippleMat) tankRippleMat.opacity = 0;
    if (tankLiqMat) tankLiqMat.opacity = 0.54;
    lastTankPh = -1;
    paintTankLiquid(st.startHex, st.targetHex, 0);
    paintTankFrontLabel(st.ph);
    syncDropperAppearance();
    updatePanelUI('factory');
  }

  /* ───────────────────────── Register 3 Top Tabs with kit main.js ───────────────────────── */
  LAB.register('ant', {
    init: function () {
      init3DOnce();
      LAB.seg('ant-remedy', function (v) {
        state.ant.remedy = v;
        resetAntState(false);
      });
      LAB.$('ant-apply').addEventListener('click', function () {
        if (activeTab === 'ant') releaseDrops();
      });
      LAB.$('ant-reset').addEventListener('click', function () {
        resetAntState(true);
      });
      updatePanelUI('ant');
    },
    show: function () { activateTab('ant'); },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('soil', {
    init: function () {
      init3DOnce();
      LAB.seg('soil-cond', function (v) {
        state.soil.cond = v;
        resetSoilState(false);
      });
      LAB.seg('soil-treat', function (v) {
        state.soil.treat = v;
        resetSoilState(false);
      });
      LAB.$('soil-apply').addEventListener('click', function () {
        if (activeTab === 'soil') releaseDrops();
      });
      LAB.$('soil-reset').addEventListener('click', function () {
        resetSoilState(true);
      });
      updatePanelUI('soil');
    },
    show: function () { activateTab('soil'); },
    frame: function (dt) { step3D(dt); }
  });

  LAB.register('factory', {
    init: function () {
      init3DOnce();
      LAB.seg('fac-treat', function (v) {
        state.factory.treat = v;
        resetFactoryState(false);
      });
      LAB.$('fac-apply').addEventListener('click', function () {
        if (activeTab === 'factory') releaseDrops();
      });
      LAB.$('fac-reset').addEventListener('click', function () {
        resetFactoryState(true);
      });
      updatePanelUI('factory');
    },
    show: function () { activateTab('factory'); },
    frame: function (dt) { step3D(dt); }
  });
})();
