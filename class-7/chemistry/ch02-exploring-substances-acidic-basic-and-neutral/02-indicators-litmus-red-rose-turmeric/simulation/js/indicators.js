/* Activity 2.2: Natural Indicators — 3D Chemistry Workbench
 * Three top tabs sharing one offline Three.js WebGL scene on a Class 6 wooden lab bench
 * with a minimal studio lab backdrop and Nano Banana PBR textures:
 *   Tab 1 (litmus):   Sample dropper bottle -> Blue & Red litmus paper strips on porcelain plate
 *   Tab 2 (rose):     Red rose extract dropper bottle -> Glass beaker containing test sample
 *   Tab 3 (turmeric): Sample dropper bottle -> Turmeric (haldi) paper strip on porcelain plate
 * Clicking/tapping anywhere on the 3D dropper bottle releases drops!
 */
(function () {
  var activeTab = 'litmus'; // 'litmus' | 'rose' | 'turmeric'

  var SAMPLES = {
    lemon:   { name: 'Lemon juice',    short: 'LEMON JUICE',    type: 'acid',    label: 'Acidic',  liqHex: '#f6d55c', bottleTint: '#e8bc28', band: '#d97706', alpha: 0.62 },
    vinegar: { name: 'Vinegar',        short: 'VINEGAR',        type: 'acid',    label: 'Acidic',  liqHex: '#dde7ef', bottleTint: '#c8d8e6', band: '#dc2626', alpha: 0.42 },
    soap:    { name: 'Soap solution',  short: 'SOAP SOLUTION',  type: 'base',    label: 'Basic',   liqHex: '#9ecff5', bottleTint: '#6cb5ee', band: '#2563eb', alpha: 0.58 },
    baking:  { name: 'Baking soda',    short: 'BAKING SODA',    type: 'base',    label: 'Basic',   liqHex: '#e2eff8', bottleTint: '#c3dcf0', band: '#0284c7', alpha: 0.52 },
    water:   { name: 'Tap water',      short: 'TAP WATER',      type: 'neutral', label: 'Neutral', liqHex: '#c6e4f7', bottleTint: '#9dd0f0', band: '#475569', alpha: 0.36 },
    sugar:   { name: 'Sugar solution', short: 'SUGAR SOLUTION', type: 'neutral', label: 'Neutral', liqHex: '#e8eff5', bottleTint: '#d4e2ee', band: '#64748b', alpha: 0.42 }
  };

  var ROSE_INDICATOR = {
    name: 'Red Rose Extract',
    short: 'RED ROSE',
    sub: 'NATURAL INDICATOR',
    liqHex: '#d6336c',
    band: '#be185d'
  };

  // Independent per-tab state so each tab preserves its own sample selection & recorded log
  var state = {
    litmus:   { sample: 'lemon', tested: false, mixBlue: 0, mixRed: 0, blueTarget: '#2474d6', redTarget: '#d92648', testedTypes: {}, log: [] },
    rose:     { sample: 'lemon', tested: false, mix: 0, startHex: '#f6d55c', targetHex: '#d91e48', testedTypes: {}, log: [] },
    turmeric: { sample: 'lemon', tested: false, mix: 0, targetCol: '#f0be1e', testedTypes: {}, log: [] }
  };

  // World constants matching Class 6 wooden bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  var BOTTLE_REST_Y = 2.92;
  var DROPPER_TIP_OFFSET = 1.03;
  var LITMUS_BLUE_X = -1.12;
  var LITMUS_RED_X  =  1.12;
  var PLATE_TOP_Y   = 0.14;
  var BEAKER_LIQ_Y  = 1.05;

  // Shared 3D engine state
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var litmusGroup, roseGroup, turmericGroup;
  var bottleGroup, bulbGroup, bottleLiquidMat, bottleMeniscusMat, bottleHighlightMat;
  var beakerLiquidMesh, beakerLiquidMat, beakerMeniscusMat, beakerLabelTex, beakerLabelCanvas;
  var beakerLiqCanvas, beakerLiqTex, beakerMenCanvas, beakerMenTex;
  var rippleMesh, rippleMat;
  var blueStripCanvas, blueStripTex, redStripCanvas, redStripTex, turStripCanvas, turStripTex;
  var paperImg = null;
  var hoveredBottle = false;

  // Falling 3D droplets & bottle animation
  var sharedDropGeo = null;
  var activeDrops = []; // { mesh, mat, x, y, z, vy, targetY, onHit }
  var anim = {
    busy: false,
    tab: null,
    phase: 'idle', // 'idle' | 'moveBlue' | 'squeezeBlue' | 'moveRed' | 'squeezeRed' | 'returnCenter' | 'squeezeSingle'
    t: 0,
    bottleX: 0,
    bottleFromX: 0,
    bottleToX: 0,
    squeeze: 0,     // 0..1 squash impulse
    dropsFired: 0,
    rippleT: -1
  };
  var idleTime = 0;

  // Orbit camera state
  var DEFAULT_CAM = { theta: 0.18, phi: 1.12, radius: 9.2, ty: 1.56 };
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

  /* ───────────────────────── Indicator Result Rules (NCERT Class 7 Curiosity Ch 2) ───────────────────────── */
  function resultFor(tabKey, sampleKey) {
    var smp = SAMPLES[sampleKey];
    var type = smp.type;
    if (tabKey === 'litmus') {
      if (type === 'acid') {
        return {
          blueText: 'Turned Red!', blueCls: 'pos', redText: 'Stays Red', redCls: '',
          short: 'Blue → Red', full: 'Blue litmus turns Red (Acidic)', cls: 'pos',
          blueCol: '#d92648', redCol: '#d92648',
          note: '<b>' + smp.name + '</b> is <b>acidic</b>. Acids turn <b>blue litmus paper red</b>, while red litmus paper stays unchanged.'
        };
      }
      if (type === 'base') {
        return {
          blueText: 'Stays Blue', blueCls: '', redText: 'Turned Blue!', redCls: 'neg',
          short: 'Red → Blue', full: 'Red litmus turns Blue (Basic)', cls: 'neg',
          blueCol: '#2474d6', redCol: '#2474d6',
          note: '<b>' + smp.name + '</b> is <b>basic</b>. Bases turn <b>red litmus paper blue</b>, while blue litmus paper stays unchanged.'
        };
      }
      return {
        blueText: 'Unchanged (Blue)', blueCls: '', redText: 'Unchanged (Red)', redCls: '',
        short: 'No change', full: 'No colour change (Neutral)', cls: '',
        blueCol: '#2474d6', redCol: '#d92648',
        note: '<b>' + smp.name + '</b> is <b>neutral</b> (neither acidic nor basic), so neither blue nor red litmus paper changes colour.'
      };
    }

    if (tabKey === 'rose') {
      if (type === 'acid') {
        return {
          short: 'Bright Red', full: 'Turns bright Red (Acidic)', cls: 'pos',
          col: '#d91e48',
          note: 'Adding <b>red rose extract</b> to acidic <b>' + smp.name.toLowerCase() + '</b> turns the solution a <b>bright shade of red</b>!'
        };
      }
      if (type === 'base') {
        return {
          short: 'Green', full: 'Turns Green (Basic)', cls: 'neg',
          col: '#1e9c5a',
          note: 'Adding <b>red rose extract</b> to basic <b>' + smp.name.toLowerCase() + '</b> turns the solution <b>green</b>!'
        };
      }
      return {
        short: 'Pale rose (no change)', full: 'Stays pale pinkish-rose (Neutral)', cls: '',
        col: '#e38aa4',
        note: '<b>' + smp.name + '</b> is <b>neutral</b>, so the red rose extract keeps its natural <b>pale pinkish-rose</b> tint without turning red or green.'
      };
    }

    // turmeric
    if (type === 'base') {
      return {
        short: 'Reddish-brown', full: 'Turns Reddish-brown (Basic)', cls: 'pos',
        col: '#9e2315',
        note: '<b>' + smp.name + '</b> is <b>basic</b>! Turmeric (haldi) turns <b>reddish-brown</b> in basic solutions — the same reason curry stains turn red when washed with soap.'
      };
    }
    if (type === 'acid') {
      return {
        short: 'Stays Yellow', full: 'Stays Yellow (Acidic)', cls: '',
        col: '#f0be1e',
        note: '<b>' + smp.name + '</b> is <b>acidic</b>, so turmeric paper stays <b>yellow</b>. Because turmeric also stays yellow in neutral liquids, turmeric only distinguishes bases.'
      };
    }
    return {
      short: 'Stays Yellow', full: 'Stays Yellow (Neutral)', cls: '',
      col: '#f0be1e',
      note: '<b>' + smp.name + '</b> is <b>neutral</b>, so turmeric paper remains <b>yellow</b> (just damp where the drops landed).'
    };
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
    ctx.fillStyle = '#875732';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(7022026);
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
    var rand = seeded(70233);
    for (var i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(148,163,184,0.12)';
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }

  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#eaf0f6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148,163,184,0.28)';
    for (var x = 128; x < w; x += 128) {
      ctx.fillRect(x, 0, 2, h);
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

  /* ───────────────────────── Dynamic Paper Strip Textures (Fibrous Nano Banana Paper + Wet Stain) ───────────────────────── */
  function paintPaperStrip(canvas, tex, baseHex, stainHex, mixAmt, labelTxt) {
    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    // Blend fibrous Nano Banana filter paper texture cleanly onto the coloured strip
    if (paperImg) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.85;
      ctx.drawImage(paperImg, 0, 0, w, h);
      ctx.restore();
    } else {
      var rand = seeded(12345);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (var i = 0; i < 200; i++) ctx.fillRect(rand() * w, rand() * h, 6, 1.5);
    }

    // Subtle crisp paper border
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    // Clean, simple radial gradient stain centered on the strip (no muddy dark fringe)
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

      // Re-apply subtle fiber texture over stain so it looks naturally absorbed into the paper
      if (paperImg) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.22;
        ctx.drawImage(paperImg, 0, 0, w, h);
        ctx.restore();
      }
    }

    // Small neat end stamp so student always knows original paper colour
    if (labelTxt) {
      ctx.save();
      ctx.font = '800 22px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = baseHex === '#f0be1e' ? 'rgba(65,42,0,0.68)' : 'rgba(255,255,255,0.72)';
      ctx.fillText(labelTxt, 20, h * 0.5);
      ctx.restore();
    }

    tex.needsUpdate = true;
  }

  function refreshAllStripTextures() {
    var ls = state.litmus;
    var lr = resultFor('litmus', ls.sample);
    paintPaperStrip(blueStripCanvas, blueStripTex, '#2474d6', lr.blueCol, ls.mixBlue, 'BLUE');
    paintPaperStrip(redStripCanvas,  redStripTex,  '#d92648', lr.redCol,  ls.mixRed,  'RED');

    var ts = state.turmeric;
    var tr = resultFor('turmeric', ts.sample);
    paintPaperStrip(turStripCanvas, turStripTex, '#f0be1e', tr.col, ts.mix, 'HALDI');
  }

  /* ───────────────────────── Dynamic Beaker Label & Dropper Liquid Sync ───────────────────────── */
  function paintBeakerLabel(sampleName) {
    var ctx = beakerLabelCanvas.getContext('2d');
    var w = beakerLabelCanvas.width, h = beakerLabelCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Graduated white laboratory mL markings on the right side of front face
    var frontX = w * 0.25;
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 3;
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    [
      { y: h * 0.28, txt: '200 mL' },
      { y: h * 0.46, txt: '150 mL' },
      { y: h * 0.64, txt: '100 mL' },
      { y: h * 0.80, txt: '50 mL' }
    ].forEach(function (m) {
      ctx.beginPath();
      ctx.moveTo(frontX + 76, m.y);
      ctx.lineTo(frontX + 106, m.y);
      ctx.stroke();
      ctx.fillText(m.txt, frontX + 112, m.y);
    });

    // Clean sample name badge on front of beaker
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    LAB.roundRect(ctx, frontX - 96, h * 0.44, 160, 56, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,33,71,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#002147';
    ctx.textAlign = 'center';
    ctx.font = '800 18px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(sampleName.toUpperCase(), frontX - 16, h * 0.52);
    ctx.fillStyle = '#64748b';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('TEST SAMPLE', frontX - 16, h * 0.64);

    beakerLabelTex.needsUpdate = true;
  }

  function syncBottleAppearance() {
    if (!bottleLiquidMat) return;
    if (activeTab === 'rose') {
      bottleLiquidMat.color.set(ROSE_INDICATOR.liqHex);
      bottleLiquidMat.opacity = 0.88;
      if (bottleMeniscusMat) bottleMeniscusMat.color.set(ROSE_INDICATOR.liqHex);
      if (chipEl) chipEl.textContent = 'Click Red Rose dropper to add drops';
    } else {
      var smp = SAMPLES[state[activeTab].sample];
      bottleLiquidMat.color.set(smp.bottleTint);
      bottleLiquidMat.opacity = Math.max(0.66, smp.alpha + 0.18);
      if (bottleMeniscusMat) bottleMeniscusMat.color.set(smp.bottleTint);
      if (chipEl) chipEl.textContent = 'Click ' + smp.name + ' dropper to drop';
    }
  }

  function paintBeakerLiquid(startHex, targetHex, mixAmt) {
    if (!beakerLiqCanvas || !beakerMenCanvas) return;
    var u = LAB.clamp(mixAmt, 0, 1);

    // 1. Vertical linear gradient sweeping smoothly downward from top meniscus to beaker bottom
    var ctx = beakerLiqCanvas.getContext('2d');
    var w = beakerLiqCanvas.width, h = beakerLiqCanvas.height;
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
      var front = u * 1.35;
      var stop0 = LAB.clamp(front - 0.55, 0, 1);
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
    beakerLiqTex.needsUpdate = true;

    // 2. Simple radial gradient expanding cleanly across the top meniscus surface
    var mctx = beakerMenCanvas.getContext('2d');
    var mw = beakerMenCanvas.width, mh = beakerMenCanvas.height;
    mctx.fillStyle = startHex;
    mctx.fillRect(0, 0, mw, mh);
    if (u > 0.005) {
      var mRgb = hexToRgb(targetHex);
      var r = mw * (0.14 + 0.56 * Math.min(1, u * 1.35));
      var mg = mctx.createRadialGradient(mw * 0.5, mh * 0.5, 0, mw * 0.5, mh * 0.5, r);
      var ma = Math.min(1, u * 1.6);
      mg.addColorStop(0.0, rgbaStr(mRgb, ma));
      mg.addColorStop(0.6, rgbaStr(mRgb, ma * 0.85));
      mg.addColorStop(1.0, rgbaStr(mRgb, 0));
      mctx.fillStyle = mg;
      mctx.fillRect(0, 0, mw, mh);
    }
    beakerMenTex.needsUpdate = true;
  }

  function syncBeakerAppearance() {
    if (!beakerLiquidMat) return;
    var rs = state.rose;
    var smp = SAMPLES[rs.sample];
    paintBeakerLabel(smp.name);
    if (!rs.tested && rs.mix <= 0.005) {
      paintBeakerLiquid(smp.liqHex, smp.liqHex, 0);
      beakerLiquidMat.opacity = Math.max(0.58, smp.alpha);
    } else {
      paintBeakerLiquid(rs.startHex, rs.targetHex, rs.mix);
      beakerLiquidMat.opacity = 0.68 + 0.14 * rs.mix;
    }
  }

  /* ───────────────────────── 3D Builders: Minimal Studio Backdrop, Class 6 Table, Bottle, Plates, Beaker ───────────────────────── */
  function buildStudioBackdrop(wallPair) {
    var g = new THREE.Group();

    // Tiled lab floor (same height as Class 6 labs)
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

    // Clean studio back wall
    var backWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 12.5), wallMat);
    backWall.position.set(0, FLOOR_Y + 6.25, -5.8);
    backWall.receiveShadow = true;
    g.add(backWall);

    // Subtle side studio return walls (minimal zero-clutter studio enclosure)
    var sideMat = new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.92, metalness: 0.01 });
    [-11.8, 11.8].forEach(function (sx) {
      var side = new THREE.Mesh(new THREE.PlaneGeometry(16, 12.5), sideMat);
      side.position.set(sx, FLOOR_Y + 6.25, 1.2);
      side.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      side.receiveShadow = true;
      g.add(side);
    });

    // Crisp architectural baseboard trim along back wall
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65, metalness: 0.05 });
    var baseboard = new THREE.Mesh(new THREE.BoxGeometry(24, 0.32, 0.12), trimMat);
    baseboard.position.set(0, FLOOR_Y + 0.16, -5.74);
    baseboard.receiveShadow = true;
    g.add(baseboard);

    // Subtle horizontal chair-rail molding across the back wall for studio depth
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

    // Main tabletop (top surface sits cleanly at y = 0)
    var topMesh = new THREE.Mesh(new THREE.BoxGeometry(TABLE_W, TABLE_THICK, TABLE_D), woodTopMat);
    topMesh.position.y = -TABLE_THICK * 0.5;
    topMesh.receiveShadow = true;
    topMesh.castShadow = true;
    g.add(topMesh);

    // Dark-wood underside apron rails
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

    // 4 sturdy tapered wooden legs down to lab floor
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

    // Classic laboratory glass eye dropper (pipette):
    // Fine tapered glass tip at y = -1.03, straight clear glass barrel to y = +0.58, black rubber squeeze bulb to y = +1.24 (no text)

    // 1. Clear borosilicate glass pipette barrel + curved shoulder + narrow capillary tip
    var glassPts = [
      new THREE.Vector2(0.024, -1.03),  // open capillary tip inner edge
      new THREE.Vector2(0.036, -1.03),  // capillary tip outer wall
      new THREE.Vector2(0.046, -0.68),  // slender straight tip
      new THREE.Vector2(0.068, -0.56),  // smooth curve shoulder
      new THREE.Vector2(0.112, -0.46),
      new THREE.Vector2(0.138, -0.36),  // straight cylindrical glass barrel
      new THREE.Vector2(0.138,  0.58),  // top seated inside rubber bulb collar
      new THREE.Vector2(0.114,  0.58),  // inner glass wall thickness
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

    // Subtle crisp glass rim highlight rings at tip and upper barrel so glass reads clearly against light studio wall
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

    // 2. Visible coloured liquid column inside the lower glass barrel & tip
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
      color: 0xe8bc28,
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.84
    });
    var innerLiq = new THREE.Mesh(new THREE.LatheGeometry(liqPts, 28), bottleLiquidMat);
    innerLiq.renderOrder = 2;
    root.add(innerLiq);

    bottleMeniscusMat = new THREE.MeshStandardMaterial({
      color: 0xe8bc28,
      roughness: 0.10,
      metalness: 0.06,
      transparent: true,
      opacity: 0.92
    });
    var liqTop = new THREE.Mesh(new THREE.CircleGeometry(0.110, 24), bottleMeniscusMat);
    liqTop.rotation.x = -Math.PI / 2;
    liqTop.position.y = 0.181;
    liqTop.renderOrder = 2;
    root.add(liqTop);

    // 3. Black rubber squeeze bulb (anchored at collar y = 0.54 so only the rubber bulb squishes on click)
    bulbGroup = new THREE.Group();
    bulbGroup.position.y = 0.54;
    root.add(bulbGroup);

    var bulbPts = [
      new THREE.Vector2(0.140, -0.02),  // snug seal around glass tube
      new THREE.Vector2(0.215, -0.02),  // flared lower rubber collar lip
      new THREE.Vector2(0.222,  0.03),
      new THREE.Vector2(0.208,  0.07),  // step into tapered bulb body
      new THREE.Vector2(0.186,  0.10),
      new THREE.Vector2(0.172,  0.34),
      new THREE.Vector2(0.156,  0.54),
      new THREE.Vector2(0.132,  0.63),  // smooth rounded top dome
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

    // Subtle dark collar recess under lip where glass barrel inserts
    var recessMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.136, 0.210, 28),
      new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.85, side: THREE.DoubleSide })
    );
    recessMesh.rotation.x = Math.PI / 2;
    recessMesh.position.y = -0.022;
    bulbGroup.add(recessMesh);

    // Subtle molded vertical specular grip ridges along the black rubber bulb (like reference photo)
    var ridgeGeo = new THREE.CylinderGeometry(0.011, 0.013, 0.42, 8);
    for (var k = 0; k < 6; k++) {
      var ang = (k / 6) * Math.PI * 2;
      var ridge = new THREE.Mesh(ridgeGeo, rubberMat);
      ridge.position.set(Math.cos(ang) * 0.165, 0.34, Math.sin(ang) * 0.165);
      ridge.rotation.z = Math.cos(ang) * 0.06;
      ridge.rotation.x = -Math.sin(ang) * 0.06;
      bulbGroup.add(ridge);
    }

    // Subtle interactive gold hover ring around rubber collar lip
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

    // Invisible padded collider cylinder so pressing anywhere along the bulb or slender glass tube triggers drops
    var hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.26, 2.38, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = 0.12;
    root.add(hitMesh);

    // Tag every descendant mesh so raycaster identifies clicks anywhere on the eye dropper
    root.traverse(function (obj) {
      obj.userData.isBottle = true;
    });

    root.position.set(0, BOTTLE_REST_Y, 0);
    return root;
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
    // Slightly beveled porcelain slab resting cleanly on y = 0
    var base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), mat);
    base.position.y = 0.06;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    // Subtle raised perimeter porcelain rim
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

  function buildLitmusApparatus(ceramicPair) {
    var g = new THREE.Group();
    g.add(makePorcelainPlate(ceramicPair, 4.4, 2.35));

    blueStripCanvas = document.createElement('canvas'); blueStripCanvas.width = 512; blueStripCanvas.height = 192;
    blueStripTex = new THREE.CanvasTexture(blueStripCanvas); setSRGB(blueStripTex); blueStripTex.anisotropy = 4;

    redStripCanvas = document.createElement('canvas'); redStripCanvas.width = 512; redStripCanvas.height = 192;
    redStripTex = new THREE.CanvasTexture(redStripCanvas); setSRGB(redStripTex); redStripTex.anisotropy = 4;

    var stripGeo = new THREE.BoxGeometry(1.75, 0.028, 0.68);
    var blueMat = new THREE.MeshStandardMaterial({ map: blueStripTex, roughness: 0.86, metalness: 0.02 });
    var redMat  = new THREE.MeshStandardMaterial({ map: redStripTex,  roughness: 0.86, metalness: 0.02 });

    var blueStrip = new THREE.Mesh(stripGeo, blueMat);
    blueStrip.position.set(LITMUS_BLUE_X, 0.136, 0);
    blueStrip.castShadow = true;
    blueStrip.receiveShadow = true;
    g.add(blueStrip);

    var redStrip = new THREE.Mesh(stripGeo, redMat);
    redStrip.position.set(LITMUS_RED_X, 0.136, 0);
    redStrip.castShadow = true;
    redStrip.receiveShadow = true;
    g.add(redStrip);

    return g;
  }

  function buildRoseApparatus() {
    var g = new THREE.Group();

    // Subtle circular cork/rubber coaster pad under beaker
    var pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.16, 0.05, 36),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72, metalness: 0.04 })
    );
    pad.position.y = 0.025;
    pad.receiveShadow = true;
    g.add(pad);

    // Glass beaker outer shell (LatheGeometry with flared pouring rim)
    var beakerPts = [
      new THREE.Vector2(0.001, 0.05),
      new THREE.Vector2(0.84,  0.05),
      new THREE.Vector2(0.90,  0.12),
      new THREE.Vector2(0.92,  1.66),
      new THREE.Vector2(0.99,  1.76),
      new THREE.Vector2(0.93,  1.78),
      new THREE.Vector2(0.86,  1.66),
      new THREE.Vector2(0.84,  0.14),
      new THREE.Vector2(0.001, 0.14)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.10,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var beakerMesh = new THREE.Mesh(new THREE.LatheGeometry(beakerPts, 40), glassMat);
    beakerMesh.castShadow = true;
    beakerMesh.renderOrder = 4;
    g.add(beakerMesh);

    // Liquid body inside beaker (y = 0.15 .. 1.05) with smooth vertical gradient texture
    beakerLiqCanvas = document.createElement('canvas');
    beakerLiqCanvas.width = 64;
    beakerLiqCanvas.height = 256;
    beakerLiqTex = new THREE.CanvasTexture(beakerLiqCanvas);
    setSRGB(beakerLiqTex);

    beakerLiquidMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: beakerLiqTex,
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.68
    });
    beakerLiquidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.83, 0.82, 0.90, 36), beakerLiquidMat);
    beakerLiquidMesh.position.y = 0.60;
    beakerLiquidMesh.renderOrder = 2;
    g.add(beakerLiquidMesh);

    // Glossy meniscus disk at top of liquid with radial diffusion gradient texture
    beakerMenCanvas = document.createElement('canvas');
    beakerMenCanvas.width = 128;
    beakerMenCanvas.height = 128;
    beakerMenTex = new THREE.CanvasTexture(beakerMenCanvas);
    setSRGB(beakerMenTex);

    beakerMeniscusMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: beakerMenTex,
      roughness: 0.08,
      metalness: 0.06,
      transparent: true,
      opacity: 0.88
    });
    var meniscus = new THREE.Mesh(new THREE.CircleGeometry(0.83, 36), beakerMeniscusMat);
    meniscus.rotation.x = -Math.PI / 2;
    meniscus.position.y = BEAKER_LIQ_Y + 0.003;
    meniscus.renderOrder = 3;
    g.add(meniscus);

    // Expanding droplet splash ripple ring on liquid surface
    rippleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    rippleMesh = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.12, 32), rippleMat);
    rippleMesh.rotation.x = -Math.PI / 2;
    rippleMesh.position.y = BEAKER_LIQ_Y + 0.012;
    rippleMesh.renderOrder = 5;
    g.add(rippleMesh);

    // Crisp printed graduated ticks + sample label wrapped onto beaker outer surface
    beakerLabelCanvas = document.createElement('canvas');
    beakerLabelCanvas.width = 1024;
    beakerLabelCanvas.height = 384;
    beakerLabelTex = new THREE.CanvasTexture(beakerLabelCanvas);
    setSRGB(beakerLabelTex);
    beakerLabelTex.anisotropy = 4;

    var decal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.925, 0.918, 1.38, 40, 1, true),
      new THREE.MeshBasicMaterial({ map: beakerLabelTex, transparent: true, depthWrite: false })
    );
    decal.position.y = 0.92;
    decal.rotation.y = -Math.PI * 0.5;
    decal.renderOrder = 5;
    g.add(decal);

    return g;
  }

  function buildTurmericApparatus(ceramicPair) {
    var g = new THREE.Group();
    g.add(makePorcelainPlate(ceramicPair, 3.85, 2.20));

    turStripCanvas = document.createElement('canvas'); turStripCanvas.width = 512; turStripCanvas.height = 192;
    turStripTex = new THREE.CanvasTexture(turStripCanvas); setSRGB(turStripTex); turStripTex.anisotropy = 4;

    var turStrip = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 0.032, 0.88),
      new THREE.MeshStandardMaterial({ map: turStripTex, roughness: 0.88, metalness: 0.02 })
    );
    turStrip.position.set(0, 0.138, 0);
    turStrip.castShadow = true;
    turStrip.receiveShadow = true;
    g.add(turStrip);

    return g;
  }

  /* ───────────────────────── Droplet Spawning & Bottle Squeeze Sequence ───────────────────────── */
  function spawnDroplet(x, startY, targetY, hexCol, onHit) {
    if (!sharedDropGeo) sharedDropGeo = new THREE.SphereGeometry(0.052, 14, 14);
    var mat = new THREE.MeshStandardMaterial({
      color: hexCol,
      roughness: 0.12,
      metalness: 0.04,
      transparent: true,
      opacity: 0.90
    });
    var m = new THREE.Mesh(sharedDropGeo, mat);
    m.scale.set(0.85, 1.35, 0.85); // teardrop stretch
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

  function releaseDrops() {
    if (anim.busy) return;
    var tab = activeTab;
    var stTab = state[tab];

    if (tab === 'litmus') {
      stTab.tested = false;
      stTab.mixBlue = 0;
      stTab.mixRed = 0;
      refreshAllStripTextures();
      anim.busy = true;
      anim.tab = 'litmus';
      anim.phase = 'moveBlue';
      anim.t = 0;
      anim.bottleFromX = anim.bottleX;
      anim.bottleToX = LITMUS_BLUE_X;
      anim.dropsFired = 0;
    } else if (tab === 'rose') {
      var smp = SAMPLES[stTab.sample];
      var res = resultFor('rose', stTab.sample);
      stTab.startHex = smp.liqHex;
      stTab.targetHex = res.col;
      stTab.mix = 0;
      stTab.tested = false;
      syncBeakerAppearance();
      anim.busy = true;
      anim.tab = 'rose';
      anim.phase = 'squeezeSingle';
      anim.t = 0;
      anim.dropsFired = 0;
    } else {
      stTab.tested = false;
      stTab.mix = 0;
      refreshAllStripTextures();
      anim.busy = true;
      anim.tab = 'turmeric';
      anim.phase = 'squeezeSingle';
      anim.t = 0;
      anim.dropsFired = 0;
    }
  }

  function recordObservation(tabKey) {
    var stTab = state[tabKey];
    var smp = SAMPLES[stTab.sample];
    var res = resultFor(tabKey, stTab.sample);
    stTab.tested = true;
    stTab.testedTypes[smp.type] = true;

    var exists = stTab.log.some(function (r) { return r.sampleKey === stTab.sample; });
    if (!exists) {
      stTab.log.unshift({ sampleKey: stTab.sample, name: smp.name, result: res.short, nature: smp.label });
      if (stTab.log.length > 6) stTab.log.pop();
    }
    updatePanelUI(tabKey);
  }

  /* ───────────────────────── Right-Panel UI Sync (Per Tab) ───────────────────────── */
  function renderLogTable(logArr, emptyMsg) {
    if (!logArr.length) return '<span class="sub">' + emptyMsg + '</span>';
    var rows = logArr.map(function (r) {
      return '<tr><td>' + r.name + '</td><td><b>' + r.result + '</b></td><td>' + r.nature + '</td></tr>';
    }).join('');
    return '<table><thead><tr><th>Sample</th><th>Observed</th><th>Nature</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function updatePanelUI(tabKey) {
    var stTab = state[tabKey];
    var smp = SAMPLES[stTab.sample];
    var res = resultFor(tabKey, stTab.sample);
    var typesCount = Object.keys(stTab.testedTypes).length;

    if (tabKey === 'litmus') {
      LAB.$('lit-cur-sample').textContent = stTab.tested ? (smp.name + ' (' + smp.label + ')') : (smp.name + ' — ready');
      var bEl = LAB.$('lit-blue'), rEl = LAB.$('lit-red'), resEl = LAB.$('lit-result');
      if (stTab.tested) {
        bEl.textContent = res.blueText; bEl.className = res.blueCls;
        rEl.textContent = res.redText;  rEl.className = res.redCls;
        resEl.textContent = res.full;   resEl.className = res.cls;
        LAB.$('lit-explain').innerHTML = res.note;
      } else {
        bEl.textContent = 'Unchanged (Blue)'; bEl.className = '';
        rEl.textContent = 'Unchanged (Red)';  rEl.className = '';
        resEl.textContent = 'Click the dropper to test'; resEl.className = '';
        LAB.$('lit-explain').innerHTML = '<b>Litmus</b> is extracted from lichens. Click anywhere on the 3D <b>' + smp.name + '</b> dropper above the porcelain plate to release drops onto both blue and red litmus strips.';
      }
      LAB.$('lit-table').innerHTML = renderLogTable(stTab.log, 'No litmus tests recorded yet.');
      LAB.steps('lit-steps', typesCount >= 3 ? 3 : (stTab.tested ? 2 : 1));

    } else if (tabKey === 'rose') {
      LAB.$('rose-cur-sample').textContent = stTab.tested ? (smp.name + ' (' + smp.label + ')') : (smp.name + ' — ready');
      var rrEl = LAB.$('rose-result');
      if (stTab.tested) {
        rrEl.textContent = res.full; rrEl.className = res.cls;
        LAB.$('rose-explain').innerHTML = res.note;
      } else {
        rrEl.textContent = 'Click the dropper to test'; rrEl.className = '';
        LAB.$('rose-explain').innerHTML = '<b>Red rose extract</b> is made by soaking crushed fallen red rose petals in hot water. Click anywhere on the 3D <b>Red Rose Extract</b> dropper to drip it into the beaker of <b>' + smp.name.toLowerCase() + '</b>.';
      }
      LAB.$('rose-table').innerHTML = renderLogTable(stTab.log, 'No red rose tests recorded yet.');
      LAB.steps('rose-steps', typesCount >= 3 ? 3 : (stTab.tested ? 2 : 1));

    } else {
      LAB.$('tur-cur-sample').textContent = stTab.tested ? (smp.name + ' (' + smp.label + ')') : (smp.name + ' — ready');
      var trEl = LAB.$('tur-result');
      if (stTab.tested) {
        trEl.textContent = res.full; trEl.className = res.cls;
        LAB.$('tur-explain').innerHTML = res.note;
      } else {
        trEl.textContent = 'Click the dropper to test'; trEl.className = '';
        LAB.$('tur-explain').innerHTML = '<b>Turmeric (haldi)</b> paper is a natural kitchen indicator. Click anywhere on the 3D <b>' + smp.name + '</b> dropper to release drops onto the yellow strip and watch if its colour changes.';
      }
      LAB.$('tur-table').innerHTML = renderLogTable(stTab.log, 'No turmeric tests recorded yet.');
      LAB.steps('tur-steps', typesCount >= 3 ? 3 : (stTab.tested ? 2 : 1));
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
    var hits = raycaster.intersectObject(bottleGroup, true);
    return hits.length > 0;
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

    var pImg = new Image();
    pImg.crossOrigin = 'anonymous';
    pImg.onload = function () {
      paperImg = pImg;
      refreshAllStripTextures();
    };
    pImg.src = 'textures/paper-albedo.jpg';

    // Build shared environment + Class 6 wooden lab bench
    scene.add(buildStudioBackdrop(wallPair));
    scene.add(buildWoodenTable(woodPair));

    // Build clickable 3D dropper bottle
    bottleGroup = buildDropperBottle();
    scene.add(bottleGroup);

    // Build the 3 tabletop apparatuses
    litmusGroup   = buildLitmusApparatus(ceramicPair);
    roseGroup     = buildRoseApparatus();
    turmericGroup = buildTurmericApparatus(ceramicPair);
    scene.add(litmusGroup);
    scene.add(roseGroup);
    scene.add(turmericGroup);

    refreshAllStripTextures();
    syncBottleAppearance();
    syncBeakerAppearance();

    // Pointer listeners: click anywhere on bottle -> release drops; drag -> orbit; pinch/wheel -> zoom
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
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 4.8, 13.5);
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
      if (wasBottleClick) {
        releaseDrops();
      }
    }
    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoveredBottle = false; canvas3d.style.cursor = 'grab'; }
    });

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 4.8, 13.5);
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
    idleTime += dt;

    // Bottle animation state machine
    if (anim.busy) {
      anim.t += dt;
      if (anim.phase === 'moveBlue' || anim.phase === 'moveRed' || anim.phase === 'returnCenter') {
        var dur = 0.34;
        var u = easeInOutCubic(anim.t / dur);
        anim.bottleX = anim.bottleFromX + (anim.bottleToX - anim.bottleFromX) * u;
        if (anim.t >= dur) {
          anim.bottleX = anim.bottleToX;
          anim.t = 0;
          anim.dropsFired = 0;
          if (anim.phase === 'moveBlue') anim.phase = 'squeezeBlue';
          else if (anim.phase === 'moveRed') anim.phase = 'squeezeRed';
          else { anim.phase = 'idle'; anim.busy = false; }
        }
      } else if (anim.phase === 'squeezeBlue' || anim.phase === 'squeezeRed') {
        var isBlue = anim.phase === 'squeezeBlue';
        var smp = SAMPLES[state.litmus.sample];
        anim.squeeze = Math.sin(Math.min(1, anim.t / 0.42) * Math.PI);
        if (anim.dropsFired === 0 && anim.t >= 0.10) {
          anim.dropsFired = 1;
          spawnDroplet(anim.bottleX, BOTTLE_REST_Y - DROPPER_TIP_OFFSET, PLATE_TOP_Y, smp.bottleTint, function () {
            if (isBlue) { state.litmus.mixBlue = Math.max(state.litmus.mixBlue, 0.05); }
            else        { state.litmus.mixRed  = Math.max(state.litmus.mixRed,  0.05); }
          });
        } else if (anim.dropsFired === 1 && anim.t >= 0.25) {
          anim.dropsFired = 2;
          spawnDroplet(anim.bottleX, BOTTLE_REST_Y - DROPPER_TIP_OFFSET, PLATE_TOP_Y, smp.bottleTint, function () {
            if (!isBlue) recordObservation('litmus');
          });
        }
        if (anim.t >= 0.56) {
          anim.squeeze = 0;
          anim.t = 0;
          anim.bottleFromX = anim.bottleX;
          if (isBlue) {
            anim.bottleToX = LITMUS_RED_X;
            anim.phase = 'moveRed';
          } else {
            anim.bottleToX = 0;
            anim.phase = 'returnCenter';
          }
        }
      } else if (anim.phase === 'squeezeSingle') {
        var isRose = anim.tab === 'rose';
        var dropCol = isRose ? ROSE_INDICATOR.liqHex : SAMPLES[state.turmeric.sample].bottleTint;
        var tgtY = isRose ? BEAKER_LIQ_Y : PLATE_TOP_Y;
        anim.squeeze = Math.sin(Math.min(1, anim.t / 0.48) * Math.PI);

        if (anim.dropsFired === 0 && anim.t >= 0.08) {
          anim.dropsFired = 1;
          spawnDroplet(0, BOTTLE_REST_Y - DROPPER_TIP_OFFSET, tgtY, dropCol, function () {
            if (isRose) { anim.rippleT = 0; state.rose.mix = Math.max(state.rose.mix, 0.08); }
            else        { state.turmeric.mix = Math.max(state.turmeric.mix, 0.08); }
          });
        } else if (anim.dropsFired === 1 && anim.t >= 0.21) {
          anim.dropsFired = 2;
          spawnDroplet(0, BOTTLE_REST_Y - DROPPER_TIP_OFFSET, tgtY, dropCol, function () {
            if (isRose) anim.rippleT = 0;
          });
        } else if (anim.dropsFired === 2 && anim.t >= 0.34) {
          anim.dropsFired = 3;
          spawnDroplet(0, BOTTLE_REST_Y - DROPPER_TIP_OFFSET, tgtY, dropCol, function () {
            if (isRose) anim.rippleT = 0;
            recordObservation(anim.tab);
          });
        }
        if (anim.t >= 0.62) {
          anim.squeeze = 0;
          anim.phase = 'idle';
          anim.busy = false;
        }
      }
    } else {
      anim.squeeze += (0 - anim.squeeze) * Math.min(1, dt * 12);
    }

    // Update falling droplets physics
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

    // Smoothly grow wet stains / beaker colour transitions
    var dirtyStrips = false;
    if (state.litmus.mixBlue > 0 && state.litmus.mixBlue < 1) {
      state.litmus.mixBlue = Math.min(1, state.litmus.mixBlue + dt * 1.9);
      dirtyStrips = true;
    }
    if (state.litmus.mixRed > 0 && state.litmus.mixRed < 1) {
      state.litmus.mixRed = Math.min(1, state.litmus.mixRed + dt * 1.9);
      dirtyStrips = true;
    }
    if (state.turmeric.mix > 0 && state.turmeric.mix < 1) {
      state.turmeric.mix = Math.min(1, state.turmeric.mix + dt * 1.8);
      dirtyStrips = true;
    }
    if (dirtyStrips) refreshAllStripTextures();

    if (state.rose.mix > 0 && state.rose.mix < 1) {
      state.rose.mix = Math.min(1, state.rose.mix + dt * 1.15);
      paintBeakerLiquid(state.rose.startHex, state.rose.targetHex, state.rose.mix);
      beakerLiquidMat.opacity = 0.68 + 0.14 * state.rose.mix;
    }

    // Meniscus ripple ring in Tab 2 beaker
    if (anim.rippleT >= 0) {
      anim.rippleT += dt * 2.2;
      if (anim.rippleT >= 1) {
        anim.rippleT = -1;
        rippleMat.opacity = 0;
      } else {
        var sc = 0.6 + anim.rippleT * 5.6;
        rippleMesh.scale.set(sc, sc, 1);
        rippleMat.opacity = (1 - anim.rippleT) * 0.65;
      }
    }

    // Steady dropper position (no bobbing), rubber bulb pinch on squeeze & subtle hover ring
    bottleGroup.position.set(anim.bottleX, BOTTLE_REST_Y, 0);
    var sq = anim.squeeze;
    if (bulbGroup) bulbGroup.scale.set(1 - sq * 0.24, 1 + sq * 0.04, 1 - sq * 0.24);
    var targetGlow = hoveredBottle && !anim.busy ? 0.62 : 0.0;
    bottleHighlightMat.opacity += (targetGlow - bottleHighlightMat.opacity) * Math.min(1, dt * 12);

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  /* ───────────────────────── Tab Switching & Mounting Shared 3D Stage ───────────────────────── */
  function activateTab(tabKey) {
    init3DOnce();
    activeTab = tabKey;

    // Cancel any mid-flight drops from another tab cleanly
    clearActiveDrops();
    anim.busy = false;
    anim.phase = 'idle';
    anim.bottleX = 0;
    anim.squeeze = 0;
    anim.rippleT = -1;
    if (rippleMat) rippleMat.opacity = 0;

    // Mount shared 3D canvas + overlay tools into the active tab's .stage
    var stage = LAB.$('stage-' + tabKey);
    if (stage && canvas3d.parentNode !== stage) {
      stage.insertBefore(canvas3d, stage.firstChild);
      stage.appendChild(chipEl);
      stage.appendChild(toolsEl);
    }

    litmusGroup.visible   = (tabKey === 'litmus');
    roseGroup.visible     = (tabKey === 'rose');
    turmericGroup.visible = (tabKey === 'turmeric');

    syncBottleAppearance();
    syncBeakerAppearance();
    refreshAllStripTextures();
    updatePanelUI(tabKey);
    resize3D();
  }

  function wireTabControls(tabKey, prefix) {
    LAB.seg(prefix + '-sample', function (v) {
      var stTab = state[tabKey];
      stTab.sample = v;
      stTab.tested = false;
      if (tabKey === 'litmus') { stTab.mixBlue = 0; stTab.mixRed = 0; }
      else { stTab.mix = 0; }
      clearActiveDrops();
      anim.busy = false;
      anim.phase = 'idle';
      anim.bottleX = 0;
      syncBottleAppearance();
      syncBeakerAppearance();
      refreshAllStripTextures();
      updatePanelUI(tabKey);
    });

    LAB.$(prefix + '-drop').addEventListener('click', function () {
      if (activeTab === tabKey) releaseDrops();
    });

    LAB.$(prefix + '-reset').addEventListener('click', function () {
      var stTab = state[tabKey];
      stTab.tested = false;
      stTab.testedTypes = {};
      stTab.log = [];
      if (tabKey === 'litmus') { stTab.mixBlue = 0; stTab.mixRed = 0; }
      else { stTab.mix = 0; }
      clearActiveDrops();
      anim.busy = false;
      anim.phase = 'idle';
      anim.bottleX = 0;
      syncBottleAppearance();
      syncBeakerAppearance();
      refreshAllStripTextures();
      updatePanelUI(tabKey);
    });
  }

  /* ───────────────────────── Register 3 Separate Top Tabs with kit main.js ───────────────────────── */
  [
    { id: 'litmus',   prefix: 'lit'  },
    { id: 'rose',     prefix: 'rose' },
    { id: 'turmeric', prefix: 'tur'  }
  ].forEach(function (cfg) {
    LAB.register(cfg.id, {
      init: function () {
        init3DOnce();
        wireTabControls(cfg.id, cfg.prefix);
        updatePanelUI(cfg.id);
      },
      show: function () {
        activateTab(cfg.id);
      },
      frame: function (dt) {
        step3D(dt);
      }
    });
  });
})();
