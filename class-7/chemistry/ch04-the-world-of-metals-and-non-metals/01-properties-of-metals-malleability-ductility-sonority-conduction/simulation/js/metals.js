/* Chapter 4 Topic 1: Properties of Metals — 3D Chemistry Workbench
 * Four top tabs sharing one offline Three.js WebGLRenderer & Scene on a Class 6 wooden bench
 * with minimal studio backdrop and Nano Banana PBR textures:
 *   Tab 1 (malleability): Steel anvil + Nano Banana claw hammer -> metals flatten into sheets, non-metals crumble
 *   Tab 2 (ductility):    Wire-drawing clamp rig -> metals stretch into thin gleaming wires, non-metals snap
 *   Tab 3 (sonority):     Wooden hanging stand + clickable wooden mallet -> metals ring with sound waves + Web Audio ping
 *   Tab 4 (conduction):   Battery + switch + 3D bulb circuit -> metals & graphite light bulb + flowing current beads
 */
(function () {
  var activeTab = 'malleability';

  // World constants matching Class 6 wooden bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  var HAMMER_HANDLE_LEN = 2.35;
  var ANVIL_X = -0.55;
  var ANVIL_TOP_Y = 0.74;
  var HAMMER_REST_ANG = -0.62;

  /* ───────────────────────── Material Catalogues ───────────────────────── */
  var MAL_SAMPLES = {
    aluminium: { name: 'Aluminium',          isMetal: true,  hex: 0xd1dae5, rough: 0.24, metal: 0.72, desc: 'Soft, lightweight silvery metal used for kitchen foil.' },
    copper:    { name: 'Copper',             isMetal: true,  hex: 0xd47644, rough: 0.24, metal: 0.76, desc: 'Warm reddish-orange metal easily hammered into thin plates and sheets.' },
    iron:      { name: 'Iron',               isMetal: true,  hex: 0x7b8694, rough: 0.34, metal: 0.68, desc: 'Strong silvery-grey metal flattened into sheets for roofing and tools.' },
    coal:      { name: 'Coal (non-metal)',   isMetal: false, hex: 0x262b33, rough: 0.92, metal: 0.04, desc: 'Carbon-rich non-metal that is hard yet brittle — it shatters when hammered.' },
    sulfur:    { name: 'Sulfur (non-metal)', isMetal: false, hex: 0xe6c735, rough: 0.84, metal: 0.05, desc: 'Bright yellow crystalline non-metal that cracks and crumbles into powder.' }
  };

  var DUC_SAMPLES = {
    copper:    { name: 'Copper',             isMetal: true,  hex: 0xd47644, rough: 0.22, metal: 0.78, desc: 'Highly ductile metal drawn into kilometres of electrical house wiring.' },
    aluminium: { name: 'Aluminium',          isMetal: true,  hex: 0xd1dae5, rough: 0.24, metal: 0.72, desc: 'Lightweight ductile metal drawn into overhead power transmission cables.' },
    iron:      { name: 'Iron',               isMetal: true,  hex: 0x7b8694, rough: 0.32, metal: 0.68, desc: 'Ductile metal drawn into fencing wire, springs, and steel cables.' },
    coal:      { name: 'Coal (non-metal)',   isMetal: false, hex: 0x262b33, rough: 0.92, metal: 0.04, desc: 'Brittle non-metal — cannot be stretched and snaps cleanly under tension.' },
    sulfur:    { name: 'Sulfur (non-metal)', isMetal: false, hex: 0xe6c735, rough: 0.84, metal: 0.05, desc: 'Brittle non-metal that fractures into two pieces as soon as tension builds.' }
  };

  var SON_SAMPLES = {
    copper:    { name: 'Copper plate',   isMetal: true,  shape: 'plate', hex: 0xd47644, rough: 0.24, metal: 0.76, freq: 660, over: 1318, desc: 'Metals like copper vibrate freely and produce a rich, sustained bell-like ring.' },
    iron:      { name: 'Iron bar',       isMetal: true,  shape: 'bar',   hex: 0x7b8694, rough: 0.32, metal: 0.70, freq: 820, over: 1645, desc: 'Iron and steel bars ring clearly when struck — the reason school bells are metallic.' },
    aluminium: { name: 'Aluminium disc', isMetal: true,  shape: 'disc',  hex: 0xd1dae5, rough: 0.22, metal: 0.74, freq: 980, over: 1968, desc: 'Aluminium discs produce a crisp, high-pitched resonant chime when tapped.' },
    coal:      { name: 'Coal lump',      isMetal: false, shape: 'lump',  hex: 0x262b33, rough: 0.92, metal: 0.04, freq: 120, over: 0,    desc: 'Coal is a non-metal; its internal vibrations die immediately, giving only a dull thud.' },
    wood:      { name: 'Wood block',     isMetal: false, shape: 'block', hex: 0x9c6a3e, rough: 0.78, metal: 0.03, freq: 175, over: 0,    desc: 'Wood absorbs impact energy quickly, producing a brief muffled knock with no ringing.' }
  };

  var CON_SAMPLES = {
    copper:    { name: 'Copper',               conducts: true,  isMetal: true,  isException: false, hex: 0xd47644, rough: 0.22, metal: 0.78, brightness: 1.00, desc: 'Copper is one of the best electrical conductors — electrons glide effortlessly to light the bulb!' },
    iron:      { name: 'Iron',                 conducts: true,  isMetal: true,  isException: false, hex: 0x7b8694, rough: 0.32, metal: 0.70, brightness: 0.85, desc: 'Iron is a metal conductor that completes the circuit and lights up the bulb.' },
    aluminium: { name: 'Aluminium',            conducts: true,  isMetal: true,  isException: false, hex: 0xd1dae5, rough: 0.24, metal: 0.74, brightness: 0.95, desc: 'Aluminium conducts electricity very well and is light enough for high-voltage power lines.' },
    sulfur:    { name: 'Sulfur',               conducts: false, isMetal: false, isException: false, hex: 0xe6c735, rough: 0.84, metal: 0.05, brightness: 0.00, desc: 'Sulfur is a non-metal insulator — it blocks electric current so the bulb stays completely dark.' },
    wood:      { name: 'Wood',                 conducts: false, isMetal: false, isException: false, hex: 0x9c6a3e, rough: 0.78, metal: 0.03, brightness: 0.00, desc: 'Dry wood is an insulator; no electrons can flow across it, leaving the bulb unlit.' },
    graphite:  { name: 'Graphite (exception)', conducts: true,  isMetal: false, isException: true,  hex: 0x3b424d, rough: 0.42, metal: 0.36, brightness: 0.88, desc: 'Graphite (pencil lead) is a form of carbon — a <b>non-metal</b> — yet it is a famous <b>exception</b> that conducts electricity!' }
  };

  /* ───────────────────────── Per-Tab State ───────────────────────── */
  var state = {
    malleability: {
      sample: 'aluminium',
      strikes: 0,
      shattered: false,
      animating: false,
      animT: 0,
      impacted: false,
      testedKinds: {},
      log: []
    },
    ductility: {
      sample: 'copper',
      pull: 0,         // 0..1
      snapped: false,
      autoPull: false,
      testedKinds: {},
      log: []
    },
    sonority: {
      sample: 'copper',
      soundOn: true,
      striking: false,
      strikeT: 0,
      impacted: false,
      ringPhase: 0,
      ringAmp: 0,
      lastStruck: false,
      testedKinds: {},
      log: []
    },
    conduction: {
      sample: 'copper',
      closed: false,
      switchAnim: 0,   // 0 open -> 1 closed
      glow: 0,         // 0..1
      beadPhase: 0,
      testedKinds: {},
      log: []
    }
  };

  /* ───────────────────────── Shared 3D Engine References ───────────────────────── */
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var malGroup, ducGroup, sonGroup, conGroup;

  // Malleability 3D refs
  var hammerPivot, hammerHoverMat;
  var malIntactMesh, malIntactMat, malFragGroup, malFragments = [];
  var malSparkGroup, malSparks = [];

  // Ductility 3D refs
  var ducRightCarriage, ducCrankWheel, ducHoverMat;
  var ducWireMesh, ducWireMat;
  var ducSnapLeft, ducSnapRight, ducSnapMat;
  var ducDustGroup, ducDust = [];
  var ducSliderSetter = null;

  // Sonority 3D refs
  var sonHangPivot, sonSampleMeshes = {}, sonMalletPivot, sonHoverMat;
  var sonWaveRings = [];
  var audioCtx = null;
  var sonAudioBuffers = {};
  var sonAudioDecoding = {};
  var activeSonSource = null;
  var activeSonAudioEl = null;

  // Conduction 3D refs
  var conSwitchPivot, conHoverMat, conRodMesh, conRodMat;
  var conFilamentMat, conHaloMesh, conHaloMat, conBulbLight;
  var conBeads = [], conWireCurve = null;

  // Orbit Camera
  var DEFAULT_CAM = { theta: 0.14, phi: 1.12, radius: 9.2, ty: 1.38 };
  var targetVec = new THREE.Vector3(0, DEFAULT_CAM.ty, 0);
  var cam = {
    theta: DEFAULT_CAM.theta, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radius, ty: DEFAULT_CAM.ty,
    tTheta: DEFAULT_CAM.theta, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radius, tTy: DEFAULT_CAM.ty
  };

  // Pointer & Raycaster
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null; // 'orbit' | 'pinch' | 'interactiveCandidate'
  var downPos = { x: 0, y: 0 };
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;
  var hoveredInteractive = null;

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

  function easeOutCubic(u) {
    u = LAB.clamp(u, 0, 1);
    return 1 - Math.pow(1 - u, 3);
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
    var rand = seeded(704101);
    for (var p = 0; p < 5; p++) {
      var py = p * (h / 5);
      ctx.fillStyle = p % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,225,188,0.04)';
      ctx.fillRect(0, py, w, h / 5);
      ctx.fillStyle = 'rgba(42,20,8,0.20)';
      ctx.fillRect(0, py, w, 2);
    }
    for (var i = 0; i < 300; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(46,22,8,0.09)' : 'rgba(196,142,92,0.08)';
      ctx.fillRect(0, rand() * h, w, 1 + rand() * 2.5);
    }
  }

  function makeFallbackHammerWood(ctx, w, h) {
    ctx.fillStyle = '#c4905c';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(704102);
    for (var i = 0; i < 240; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(110,64,26,0.14)' : 'rgba(240,210,170,0.12)';
      ctx.fillRect(rand() * w, 0, 1.5 + rand() * 3, h);
    }
  }

  function makeFallbackSteel(ctx, w, h) {
    ctx.fillStyle = '#6c7785';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(704103);
    for (var i = 0; i < 420; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.10)';
      ctx.fillRect(rand() * w, rand() * h, 10 + rand() * 26, 2);
    }
  }

  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#eaf0f6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148,163,184,0.26)';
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

  /* ───────────────────────── Sonority Audio (Real Clipped Metal MP3s + Web Audio Thud/Fallback) ───────────────────────── */
  function ensureAudioCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (e) {}
    }
    return audioCtx;
  }

  function dataUriToArrayBuffer(uri) {
    var idx = uri.indexOf(',');
    var bin = atob(idx >= 0 ? uri.slice(idx + 1) : uri);
    var len = bin.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  function preloadSonorityBuffers() {
    var bank = window.SONORITY_AUDIO;
    if (!bank) return;
    var ctx = ensureAudioCtx();
    if (!ctx || !ctx.decodeAudioData) return;
    Object.keys(bank).forEach(function (k) {
      if (sonAudioBuffers[k] || sonAudioDecoding[k]) return;
      sonAudioDecoding[k] = true;
      try {
        var buf = dataUriToArrayBuffer(bank[k]);
        ctx.decodeAudioData(
          buf,
          function (decoded) {
            sonAudioBuffers[k] = decoded;
            sonAudioDecoding[k] = false;
          },
          function () {
            sonAudioDecoding[k] = false;
          }
        );
      } catch (e) {
        sonAudioDecoding[k] = false;
      }
    });
  }

  function stopSonoritySound() {
    if (activeSonSource) {
      try { activeSonSource.stop(); } catch (e) {}
      try { activeSonSource.disconnect(); } catch (e) {}
      activeSonSource = null;
    }
    if (activeSonAudioEl) {
      try {
        activeSonAudioEl.pause();
        activeSonAudioEl.currentTime = 0;
      } catch (e) {}
      activeSonAudioEl = null;
    }
  }

  function playSonoritySound(sampleKey) {
    if (!state.sonority.soundOn) return;
    stopSonoritySound();

    var bank = window.SONORITY_AUDIO;
    var clipUri = bank && bank[sampleKey];

    // 1. Real clipped MP3 for metals (Al, Cu, Fe): prefer zero-latency decoded Web Audio buffer
    if (clipUri) {
      try {
        var ctx = ensureAudioCtx();
        if (ctx && sonAudioBuffers[sampleKey]) {
          var src = ctx.createBufferSource();
          var g = ctx.createGain();
          src.buffer = sonAudioBuffers[sampleKey];
          g.gain.setValueAtTime(0.85, ctx.currentTime);
          src.connect(g);
          g.connect(ctx.destination);
          src.onended = function () {
            if (activeSonSource === src) activeSonSource = null;
          };
          activeSonSource = src;
          src.start(0);
          return;
        }
      } catch (e) {
        // Fall through to HTMLAudioElement fallback
      }

      try {
        var el = new Audio(clipUri);
        el.volume = 0.85;
        activeSonAudioEl = el;
        el.onended = function () {
          if (activeSonAudioEl === el) activeSonAudioEl = null;
        };
        var p = el.play();
        if (p && p.catch) p.catch(function () {});
        preloadSonorityBuffers();
        return;
      } catch (e) {
        // Fall through to Web Audio synthesizer fallback
      }
    }

    // 2. Web Audio synthesizer for non-metal dull thuds (coal, wood) and fallback
    try {
      var ctx2 = ensureAudioCtx();
      if (!ctx2) return;

      var smp = SON_SAMPLES[sampleKey];
      var now = ctx2.currentTime;

      if (smp.isMetal) {
        var osc1 = ctx2.createOscillator();
        var osc2 = ctx2.createOscillator();
        var gain1 = ctx2.createGain();
        var gain2 = ctx2.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(smp.freq, now);
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(smp.over, now);

        gain1.gain.setValueAtTime(0.001, now);
        gain1.gain.exponentialRampToValueAtTime(0.18, now + 0.008);
        gain1.gain.exponentialRampToValueAtTime(0.0008, now + 1.65);

        gain2.gain.setValueAtTime(0.001, now);
        gain2.gain.exponentialRampToValueAtTime(0.06, now + 0.006);
        gain2.gain.exponentialRampToValueAtTime(0.0005, now + 0.85);

        osc1.connect(gain1); gain1.connect(ctx2.destination);
        osc2.connect(gain2); gain2.connect(ctx2.destination);

        osc1.start(now); osc1.stop(now + 1.7);
        osc2.start(now); osc2.stop(now + 0.9);
      } else {
        var osc = ctx2.createOscillator();
        var gain = ctx2.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(smp.freq, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);

        osc.connect(gain); gain.connect(ctx2.destination);
        osc.start(now); osc.stop(now + 0.13);
      }
    } catch (e) {
      // Ignore if audio is blocked or unsupported
    }
  }

  /* ───────────────────────── Shared Studio Backdrop & Class 6 Wooden Bench ───────────────────────── */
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

  /* ───────────────────────── TAB 1: Malleability (Anvil + Nano Banana Claw Hammer) ───────────────────────── */
  function buildClawHammer(hammerWoodPair, hammerSteelPair) {
    // Fixed pivot at grip butt (0,0,0), handle runs along -X to -HAMMER_HANDLE_LEN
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
      roughness: 0.40
    });
    var polishedFaceMat = new THREE.MeshStandardMaterial({
      map: hammerSteelPair.albedo,
      color: 0xe6edf5,
      metalness: 0.50,
      roughness: 0.22
    });

    var handlePts = [];
    var hSegs = 24;
    for (var i = 0; i <= hSegs; i++) {
      var u = i / hSegs;
      var y = u * HAMMER_HANDLE_LEN;
      var r;
      if (u < 0.03) r = 0.03 + (u / 0.03) * 0.115;
      else if (u < 0.34) r = 0.145 - Math.sin(((u - 0.03) / 0.31) * Math.PI * 0.5) * 0.022;
      else if (u < 0.78) r = 0.123 - Math.sin(((u - 0.34) / 0.44) * Math.PI) * 0.024;
      else r = 0.123 + ((u - 0.78) / 0.22) * 0.014;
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

    // Curved carpenter claw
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

    // Subtle golden interactive hover ring around hammer head
    hammerHoverMat = new THREE.MeshBasicMaterial({ color: 0xffc20e, transparent: true, opacity: 0, side: THREE.DoubleSide });
    var hRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.39, 32), hammerHoverMat);
    hRing.rotation.x = Math.PI / 2;
    hRing.position.y = -0.44;
    head.add(hRing);

    // Padded invisible click collider around handle + head
    var hit = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.25, 0.72), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(-HAMMER_HANDLE_LEN * 0.52, 0.05, 0);
    pivot.add(hit);

    pivot.add(head);
    pivot.traverse(function (o) { o.userData.interactive = 'hammer'; });
    return pivot;
  }

  function buildMalleabilityApparatus(hammerWoodPair, hammerSteelPair) {
    var g = new THREE.Group();

    var anvilMat = new THREE.MeshStandardMaterial({
      map: hammerSteelPair.albedo,
      bumpMap: hammerSteelPair.bump,
      bumpScale: 0.014,
      color: 0x3b4452,
      metalness: 0.52,
      roughness: 0.44
    });
    var anvilFaceMat = new THREE.MeshStandardMaterial({
      map: hammerSteelPair.albedo,
      color: 0x627082,
      metalness: 0.64,
      roughness: 0.28
    });

    // Sculpted dark steel blacksmith anvil resting cleanly on bench y = 0
    var anvil = new THREE.Group();
    anvil.position.set(ANVIL_X, 0, 0);

    // Broad cast foot
    var foot = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 1.38), anvilMat);
    foot.position.y = 0.09;
    foot.castShadow = true; foot.receiveShadow = true;
    anvil.add(foot);

    // Narrower waist block
    var waist = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.30, 0.88), anvilMat);
    waist.position.y = 0.33;
    waist.castShadow = true; waist.receiveShadow = true;
    anvil.add(waist);

    // Wide flat work face (top sits cleanly at ANVIL_TOP_Y = 0.74)
    var topBlock = new THREE.Mesh(new THREE.BoxGeometry(2.20, 0.24, 1.24), anvilMat);
    topBlock.position.y = 0.60;
    topBlock.castShadow = true; topBlock.receiveShadow = true;
    anvil.add(topBlock);

    var topFace = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.03, 1.20), anvilFaceMat);
    topFace.position.y = 0.725;
    topFace.receiveShadow = true;
    anvil.add(topFace);

    // Tapered conical anvil horn extending to the left (-X)
    var horn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.92, 20), anvilMat);
    horn.rotation.z = Math.PI / 2;
    horn.position.set(-1.52, 0.56, 0);
    horn.castShadow = true;
    anvil.add(horn);

    // Hardy hole detail on right rear corner of anvil face
    var hardy = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.04, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
    );
    hardy.position.set(0.84, 0.728, -0.32);
    anvil.add(hardy);

    g.add(anvil);

    // Intact sample cube/ingot centered on anvil face (base height = 0.38)
    malIntactMat = new THREE.MeshStandardMaterial({ color: 0xd1dae5, metalness: 0.72, roughness: 0.24 });
    malIntactMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.56), malIntactMat);
    malIntactMesh.castShadow = true;
    malIntactMesh.receiveShadow = true;
    g.add(malIntactMesh);

    // Shattered non-metal fragments pool (14 irregular pieces)
    malFragGroup = new THREE.Group();
    malFragGroup.visible = false;
    var rand = seeded(41901);
    for (var i = 0; i < 14; i++) {
      var geo = new THREE.DodecahedronGeometry(0.08 + rand() * 0.09, 0);
      var m = new THREE.Mesh(geo, malIntactMat);
      m.scale.set(0.8 + rand() * 0.7, 0.5 + rand() * 0.6, 0.8 + rand() * 0.7);
      m.castShadow = true;
      m.receiveShadow = true;
      var ang = (i / 14) * Math.PI * 2 + rand() * 0.4;
      var spd = 0.85 + rand() * 1.45;
      malFragGroup.add(m);
      malFragments.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 1.4 + rand() * 1.8,
        vz: Math.sin(ang) * spd * 0.75,
        rx: (rand() - 0.5) * 9,
        rz: (rand() - 0.5) * 9,
        settled: false
      });
    }
    g.add(malFragGroup);

    // Impact sparks pool (10 bright golden-white metal strike sparks)
    malSparkGroup = new THREE.Group();
    var spGeo = new THREE.SphereGeometry(0.032, 8, 8);
    var spMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    for (var s = 0; s < 10; s++) {
      var sm = new THREE.Mesh(spGeo, spMat);
      sm.visible = false;
      malSparkGroup.add(sm);
      malSparks.push({ mesh: sm, vx: 0, vy: 0, vz: 0, life: 0 });
    }
    g.add(malSparkGroup);

    // Nano Banana claw hammer pivoted on right so its striking face hits ANVIL_X cleanly
    hammerPivot = buildClawHammer(hammerWoodPair, hammerSteelPair);
    hammerPivot.position.set(ANVIL_X + HAMMER_HANDLE_LEN, ANVIL_TOP_Y + 0.38 + 0.45, 0);
    hammerPivot.rotation.z = HAMMER_REST_ANG;
    g.add(hammerPivot);

    return g;
  }

  function syncMalleabilityVisual() {
    var st = state.malleability;
    var smp = MAL_SAMPLES[st.sample];
    malIntactMat.color.setHex(smp.hex);
    malIntactMat.roughness = smp.rough;
    malIntactMat.metalness = smp.metal;

    if (st.shattered) {
      malIntactMesh.visible = false;
      malFragGroup.visible = true;
      hammerPivot.position.y = ANVIL_TOP_Y + 0.14 + 0.45;
    } else {
      malIntactMesh.visible = true;
      malFragGroup.visible = false;
      // Progressive flattening for metals (0, 1, 2, 3 strikes)
      var sx = [1.00, 1.46, 2.02, 2.65][st.strikes] || 1;
      var sy = [1.00, 0.54, 0.27, 0.11][st.strikes] || 1;
      var sz = [1.00, 1.38, 1.72, 2.00][st.strikes] || 1;
      malIntactMesh.scale.set(sx, sy, sz);
      var h = 0.38 * sy;
      malIntactMesh.position.set(ANVIL_X, ANVIL_TOP_Y + h * 0.5, 0);
      hammerPivot.position.y = ANVIL_TOP_Y + h + 0.45;
    }
  }

  function triggerMalSparks() {
    var rand = seeded(Date.now() % 99991 + 7);
    malSparks.forEach(function (sp) {
      var a = rand() * Math.PI * 2;
      var v = 1.6 + rand() * 2.2;
      sp.mesh.position.set(ANVIL_X, ANVIL_TOP_Y + 0.16, 0);
      sp.mesh.visible = true;
      sp.vx = Math.cos(a) * v;
      sp.vy = 1.8 + rand() * 2.4;
      sp.vz = Math.sin(a) * v;
      sp.life = 0.38 + rand() * 0.22;
    });
  }

  function triggerHammerStrike() {
    var st = state.malleability;
    if (st.animating) return;
    if (st.shattered) return;
    if (MAL_SAMPLES[st.sample].isMetal && st.strikes >= 3) return;
    st.animating = true;
    st.animT = 0;
    st.impacted = false;
  }

  function applyHammerImpact() {
    var st = state.malleability;
    var smp = MAL_SAMPLES[st.sample];
    if (smp.isMetal) {
      st.strikes = Math.min(3, st.strikes + 1);
      triggerMalSparks();
    } else {
      st.strikes = 1;
      st.shattered = true;
      var rand = seeded(55123 + st.sample.charCodeAt(0));
      malFragments.forEach(function (f, i) {
        var ang = (i / malFragments.length) * Math.PI * 2 + rand() * 0.45;
        var spd = 0.9 + rand() * 1.6;
        f.mesh.position.set(ANVIL_X + (rand() - 0.5) * 0.22, ANVIL_TOP_Y + 0.16, (rand() - 0.5) * 0.22);
        f.vx = Math.cos(ang) * spd;
        f.vy = 1.5 + rand() * 1.9;
        f.vz = Math.sin(ang) * spd * 0.78;
        f.settled = false;
      });
    }
    syncMalleabilityVisual();

    st.testedKinds[smp.isMetal ? 'metal' : 'nonmetal'] = true;
    var obs = smp.isMetal ? (st.strikes >= 3 ? 'Thin sheet' : 'Flattening (' + st.strikes + '/3)') : 'Crumbled';
    var prop = smp.isMetal ? 'Malleable' : 'Brittle';
    var existing = st.log.find(function (r) { return r.key === st.sample; });
    if (existing) { existing.obs = obs; existing.prop = prop; }
    else st.log.unshift({ key: st.sample, name: smp.name, obs: obs, prop: prop });
    updateMalleabilityUI();
  }

  function updateMalleabilityUI() {
    var st = state.malleability;
    var smp = MAL_SAMPLES[st.sample];
    LAB.$('mal-cur').textContent = smp.name;
    LAB.$('mal-strikes').textContent = st.shattered ? '1 (shattered!)' : (st.strikes + ' / 3');

    var shapeTxt = 'Intact solid block';
    var resTxt = 'Strike to test';
    var resCls = '';
    if (st.shattered) {
      shapeTxt = 'Crumbled into fragments';
      resTxt = 'Brittle (Non-metal)';
      resCls = 'pos';
    } else if (st.strikes > 0) {
      shapeTxt = ['Intact solid block', 'Partially flattened plate', 'Wide thin sheet', 'Gleaming ultra-thin foil sheet!'][st.strikes];
      resTxt = 'Malleable (Metal)';
      resCls = 'neg';
    }
    LAB.$('mal-shape').textContent = shapeTxt;
    var rEl = LAB.$('mal-result');
    rEl.textContent = resTxt;
    rEl.className = resCls;

    var btn = LAB.$('mal-strike');
    if (st.shattered) {
      btn.textContent = 'Sample crumbled — reset or switch';
      btn.disabled = true;
    } else if (smp.isMetal && st.strikes >= 3) {
      btn.textContent = 'Flattened into thin sheet!';
      btn.disabled = true;
    } else {
      btn.textContent = st.strikes > 0 ? 'Strike again (' + st.strikes + '/3)' : 'Strike with hammer';
      btn.disabled = false;
    }

    if (st.strikes === 0 && !st.shattered) {
      LAB.$('mal-explain').innerHTML = '<b>Malleability</b> is the property by which a material can be beaten into thin sheets without breaking. Click the 3D claw hammer to test <b>' + smp.name + '</b>.';
    } else if (smp.isMetal) {
      LAB.$('mal-explain').innerHTML = '<b>' + smp.name + '</b> is <b>malleable</b>! Metal atoms slide past one another in layers without breaking bonds, flattening into a smooth sheet. ' + smp.desc;
    } else {
      LAB.$('mal-explain').innerHTML = '<b>' + smp.name + '</b> is <b>brittle (not malleable)</b>! Non-metals cannot deform into sheets — hammering shatters them into small pieces. ' + smp.desc;
    }

    LAB.$('mal-table').innerHTML = renderLog(st.log, 'No hammer tests recorded yet.');
    var kinds = Object.keys(st.testedKinds).length;
    LAB.steps('mal-steps', kinds >= 2 ? 3 : (st.strikes > 0 ? 2 : 1));
    if (activeTab === 'malleability' && chipEl) {
      chipEl.textContent = st.shattered ? 'Crumbled! Pick another sample' : (st.strikes >= 3 ? 'Flattened into sheet!' : 'Click 3D hammer to strike');
    }
  }

  /* ───────────────────────── TAB 2: Ductility (Wire-Drawing Clamp Rig) ───────────────────────── */
  function buildDuctilityApparatus(hammerSteelPair) {
    var g = new THREE.Group();

    var darkSteel = new THREE.MeshStandardMaterial({
      map: hammerSteelPair.albedo,
      color: 0x2f3a4a,
      metalness: 0.48,
      roughness: 0.44
    });
    var chromeSteel = new THREE.MeshStandardMaterial({
      color: 0xd5dee8,
      metalness: 0.72,
      roughness: 0.22
    });
    var brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a23d,
      metalness: 0.62,
      roughness: 0.30
    });

    // Heavy machined benchtop rail base resting on y = 0
    var base = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.22, 1.65), darkSteel);
    base.position.y = 0.11;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    // Dual cylindrical guide rails running along X
    [-0.52, 0.52].forEach(function (rz) {
      var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 6.1, 18), chromeSteel);
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0, 0.46, rz);
      rod.castShadow = true;
      g.add(rod);
    });

    // End support blocks at x = -2.95 and x = +2.95
    [-2.95, 2.95].forEach(function (ex) {
      var blk = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.96, 1.48), darkSteel);
      blk.position.set(ex, 0.68, 0);
      blk.castShadow = true; blk.receiveShadow = true;
      g.add(blk);
    });

    // Lead screw running along center from right end into movable carriage
    var screw = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.6, 16), chromeSteel);
    screw.rotation.z = Math.PI / 2;
    screw.position.set(1.25, 0.46, 0);
    g.add(screw);

    // Brass hand crank wheel on right end (x = +3.24)
    ducCrankWheel = new THREE.Group();
    ducCrankWheel.position.set(3.24, 0.68, 0);
    var wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 14, 28), brassMat);
    wheelRim.rotation.y = Math.PI / 2;
    wheelRim.castShadow = true;
    ducCrankWheel.add(wheelRim);
    for (var sp = 0; sp < 4; sp++) {
      var spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 10), brassMat);
      spoke.rotation.x = (sp / 4) * Math.PI;
      ducCrankWheel.add(spoke);
    }
    var knob = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.24, 14), darkSteel);
    knob.rotation.z = Math.PI / 2;
    knob.position.set(0.14, 0.34, 0);
    ducCrankWheel.add(knob);
    g.add(ducCrankWheel);

    // Helper to build a clamping vise jaw
    function makeClampJaw() {
      var cg = new THREE.Group();
      var body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.05, 1.32), darkSteel);
      body.position.y = 0.74;
      body.castShadow = true; body.receiveShadow = true;
      cg.add(body);

      var upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.56), chromeSteel);
      upperJaw.position.y = 1.36;
      upperJaw.castShadow = true;
      cg.add(upperJaw);

      var screwPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 14), brassMat);
      screwPost.position.y = 1.62;
      cg.add(screwPost);

      var tBar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.52, 12), brassMat);
      tBar.rotation.z = Math.PI / 2;
      tBar.position.y = 1.76;
      cg.add(tBar);
      return cg;
    }

    // Left fixed clamp at x = -2.15
    var leftClamp = makeClampJaw();
    leftClamp.position.x = -2.15;
    g.add(leftClamp);

    // Right movable clamp carriage (starts at x = 0.05, slides to x = 2.35)
    ducRightCarriage = makeClampJaw();
    ducRightCarriage.position.x = 0.05;

    ducHoverMat = new THREE.MeshBasicMaterial({ color: 0xffc20e, transparent: true, opacity: 0, side: THREE.DoubleSide });
    var hoverRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.40, 28), ducHoverMat);
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.position.y = 1.78;
    ducRightCarriage.add(hoverRing);

    var hitCarriage = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 1.5), new THREE.MeshBasicMaterial({ visible: false }));
    hitCarriage.position.y = 0.95;
    ducRightCarriage.add(hitCarriage);
    ducRightCarriage.traverse(function (o) { o.userData.interactive = 'clamp'; });
    g.add(ducRightCarriage);

    // Continuous ductile specimen rod/wire centered between left jaw (-1.88) and right jaw (x - 0.27)
    ducWireMat = new THREE.MeshStandardMaterial({ color: 0xd47644, metalness: 0.78, roughness: 0.22 });
    ducWireMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.0, 28), ducWireMat);
    ducWireMesh.rotation.z = Math.PI / 2;
    ducWireMesh.position.y = 1.18;
    ducWireMesh.castShadow = true;
    g.add(ducWireMesh);

    // Snapped brittle specimen halves (for Coal / Sulfur)
    ducSnapMat = new THREE.MeshStandardMaterial({ color: 0x262b33, metalness: 0.04, roughness: 0.90 });
    ducSnapLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.92, 10), ducSnapMat);
    ducSnapLeft.rotation.z = Math.PI / 2;
    ducSnapLeft.position.set(-1.42, 1.18, 0);
    ducSnapLeft.visible = false;
    ducSnapLeft.castShadow = true;
    g.add(ducSnapLeft);

    ducSnapRight = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.92, 10), ducSnapMat);
    ducSnapRight.rotation.z = Math.PI / 2;
    ducSnapRight.position.set(0.35, 1.18, 0);
    ducSnapRight.visible = false;
    ducSnapRight.castShadow = true;
    g.add(ducSnapRight);

    // Snap dust chips
    ducDustGroup = new THREE.Group();
    var dGeo = new THREE.DodecahedronGeometry(0.055, 0);
    for (var k = 0; k < 10; k++) {
      var dm = new THREE.Mesh(dGeo, ducSnapMat);
      dm.visible = false;
      ducDustGroup.add(dm);
      ducDust.push({ mesh: dm, vx: 0, vy: 0, vz: 0, life: 0 });
    }
    g.add(ducDustGroup);

    return g;
  }

  function triggerDucDust(snapX) {
    var rand = seeded(88321);
    ducDust.forEach(function (d) {
      d.mesh.position.set(snapX + (rand() - 0.5) * 0.14, 1.18, (rand() - 0.5) * 0.14);
      d.mesh.visible = true;
      d.vx = (rand() - 0.5) * 1.1;
      d.vy = 0.6 + rand() * 1.1;
      d.vz = (rand() - 0.5) * 1.0;
      d.life = 1.0;
    });
  }

  function syncDuctilityVisual() {
    var st = state.ductility;
    var smp = DUC_SAMPLES[st.sample];
    var u = LAB.clamp(st.pull, 0, 1);

    // Move right clamp smoothly from x = 0.05 to x = 2.35
    var rightX = 0.05 + u * 2.30;
    ducRightCarriage.position.x = rightX;
    ducCrankWheel.rotation.x = u * Math.PI * 5.0;

    var leftInnerX = -1.88;
    var rightInnerX = rightX - 0.27;
    var span = Math.max(0.4, rightInnerX - leftInnerX);
    var midX = (leftInnerX + rightInnerX) * 0.5;

    ducWireMat.color.setHex(smp.hex);
    ducWireMat.metalness = smp.metal;
    ducWireMat.roughness = smp.rough;

    ducSnapMat.color.setHex(smp.hex);
    ducSnapMat.metalness = smp.metal;
    ducSnapMat.roughness = smp.rough;

    if (!smp.isMetal && u >= 0.26) {
      if (!st.snapped) {
        st.snapped = true;
        triggerDucDust(-0.92);
      }
      ducWireMesh.visible = false;
      ducSnapLeft.visible = true;
      ducSnapRight.visible = true;
      ducSnapLeft.position.set(leftInnerX + 0.44, 1.18, 0);
      ducSnapRight.position.set(rightInnerX - 0.44, 1.18, 0);
    } else {
      st.snapped = false;
      ducWireMesh.visible = true;
      ducSnapLeft.visible = false;
      ducSnapRight.visible = false;
      // Smoothly elongate and thin down (approx constant volume feel)
      var thin = smp.isMetal ? (1.0 - 0.72 * Math.pow(u, 0.78)) : (1.0 - 0.08 * u);
      ducWireMesh.position.set(midX, 1.18, 0);
      ducWireMesh.scale.set(thin, span, thin);
    }
  }

  function recordDuctilityIfDone() {
    var st = state.ductility;
    var smp = DUC_SAMPLES[st.sample];
    if ((smp.isMetal && st.pull >= 0.75) || (!smp.isMetal && st.snapped)) {
      st.testedKinds[smp.isMetal ? 'metal' : 'nonmetal'] = true;
      var obs = smp.isMetal ? 'Stretched into thin wire' : 'Snapped in two';
      var prop = smp.isMetal ? 'Ductile' : 'Brittle';
      var ex = st.log.find(function (r) { return r.key === st.sample; });
      if (!ex) st.log.unshift({ key: st.sample, name: smp.name, obs: obs, prop: prop });
    }
  }

  function updateDuctilityUI() {
    var st = state.ductility;
    var smp = DUC_SAMPLES[st.sample];
    var u = st.pull;

    LAB.$('duc-cur').textContent = smp.name;
    if (st.snapped) {
      LAB.$('duc-len').textContent = 'Snapped at 26% pull!';
      LAB.$('duc-thick').textContent = 'Broken into 2 pieces';
    } else {
      var mult = 1.0 + u * 1.45;
      LAB.$('duc-len').textContent = mult.toFixed(2) + '× original';
      LAB.$('duc-thick').textContent = u < 0.2 ? 'Thick rod' : (u < 0.65 ? 'Thinning strand' : 'Fine gleaming wire');
    }

    var resEl = LAB.$('duc-result');
    if (st.snapped) {
      resEl.textContent = 'Brittle — Not ductile';
      resEl.className = 'pos';
      LAB.$('duc-explain').innerHTML = '<b>' + smp.name + '</b> snapped cleanly! Non-metals cannot be drawn into wires because their rigid bonds break under tension. ' + smp.desc;
    } else if (u >= 0.75 && smp.isMetal) {
      resEl.textContent = 'Ductile (Metal)';
      resEl.className = 'neg';
      LAB.$('duc-explain').innerHTML = '<b>' + smp.name + '</b> is <b>ductile</b>! It stretched smoothly into a long, thin, gleaming wire without breaking. ' + smp.desc;
    } else {
      resEl.textContent = u > 0.05 ? 'Pulling specimen…' : 'Pull to test';
      resEl.className = '';
      LAB.$('duc-explain').innerHTML = '<b>Ductility</b> is the ability of a material to be drawn into thin wires. Press <b>Pull into wire</b> or slide the tension control to test <b>' + smp.name + '</b>.';
    }

    LAB.$('duc-table').innerHTML = renderLog(st.log, 'No wire-drawing tests recorded yet.');
    var kinds = Object.keys(st.testedKinds).length;
    LAB.steps('duc-steps', kinds >= 2 ? 3 : ((u >= 0.75 || st.snapped) ? 2 : 1));
    if (activeTab === 'ductility' && chipEl) {
      chipEl.textContent = st.snapped ? 'Snapped! Try a metal specimen' : (u >= 0.9 ? 'Drawn into thin wire!' : 'Click clamp or Pull into wire');
    }
  }

  /* ───────────────────────── TAB 3: Sonority (Hanging Stand + Wooden Mallet + Sound Waves) ───────────────────────── */
  function buildSonorityApparatus(woodPair, hammerWoodPair) {
    var g = new THREE.Group();

    var standWood = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      color: 0xd9bfa0,
      roughness: 0.66,
      metalness: 0.03
    });
    var cordMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });

    // Wooden portal stand resting cleanly on bench y = 0
    var standBase = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.22, 1.55), standWood);
    standBase.position.set(-0.35, 0.11, 0);
    standBase.castShadow = true; standBase.receiveShadow = true;
    g.add(standBase);

    [-1.75, 1.05].forEach(function (px) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.85, 0.24), standWood);
      post.position.set(px, 1.62, 0);
      post.castShadow = true; post.receiveShadow = true;
      g.add(post);
    });

    var crossbar = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.22, 0.28), standWood);
    crossbar.position.set(-0.35, 3.05, 0);
    crossbar.castShadow = true;
    g.add(crossbar);

    // Brass suspension hooks on crossbar
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a23d, metalness: 0.65, roughness: 0.28 });
    [-0.70, 0.00].forEach(function (hx) {
      var hook = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 16), brassMat);
      hook.position.set(hx, 2.92, 0);
      g.add(hook);
    });

    // Hanging pendulum pivot centered under crossbar (x = -0.35, y = 2.92)
    sonHangPivot = new THREE.Group();
    sonHangPivot.position.set(-0.35, 2.92, 0);
    g.add(sonHangPivot);

    // Two thin suspension cords descending from pivot to specimen
    [-0.35, 0.35].forEach(function (cx) {
      var cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.05, 8), cordMat);
      cord.position.set(cx, -0.52, 0);
      sonHangPivot.add(cord);
    });

    // Build distinct 3D geometries for each of the 5 specimens
    Object.keys(SON_SAMPLES).forEach(function (k) {
      var s = SON_SAMPLES[k];
      var mat = new THREE.MeshStandardMaterial({
        color: s.hex,
        metalness: s.metal,
        roughness: s.rough,
        map: k === 'wood' ? hammerWoodPair.albedo : null
      });
      var mesh;
      if (s.shape === 'plate') {
        mesh = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.15, 0.14), mat);
      } else if (s.shape === 'bar') {
        mesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.48, 0.24), mat);
      } else if (s.shape === 'disc') {
        mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.12, 36), mat);
        mesh.rotation.x = Math.PI / 2;
      } else if (s.shape === 'lump') {
        mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 1), mat);
        mesh.scale.set(1.05, 0.92, 0.78);
      } else {
        mesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.44), mat);
      }
      mesh.position.set(0, -1.42, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.visible = (k === 'copper');
      sonHangPivot.add(mesh);
      sonSampleMeshes[k] = mesh;
    });

    // Expanding 3D sound-wave rings radiating from specimen center (-0.35, 1.50, 0)
    for (var r = 0; r < 5; r++) {
      var wMat = new THREE.MeshBasicMaterial({ color: 0xffc20e, transparent: true, opacity: 0, side: THREE.DoubleSide });
      var wMesh = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.024, 10, 42), wMat);
      wMesh.position.set(-0.35, 1.50, 0.14);
      wMesh.visible = false;
      g.add(wMesh);
      sonWaveRings.push({ mesh: wMesh, mat: wMat, age: -1, maxAge: 1.4, metal: true });
    }

    // Clickable 3D wooden mallet poised to the right of the specimen
    sonMalletPivot = new THREE.Group();
    sonMalletPivot.position.set(2.05, 0.45, 0.08);
    sonMalletPivot.rotation.z = -0.28;

    var malletWood = new THREE.MeshStandardMaterial({
      map: hammerWoodPair.albedo,
      bumpMap: hammerWoodPair.bump,
      bumpScale: 0.008,
      color: 0xe6c396,
      roughness: 0.52,
      metalness: 0.04
    });
    var malletHeadMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      color: 0xb07542,
      roughness: 0.48,
      metalness: 0.05
    });

    // Turned wooden shaft extending upward (+Y)
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.078, 1.65, 18), malletWood);
    shaft.position.y = 0.82;
    shaft.castShadow = true;
    sonMalletPivot.add(shaft);

    // Barrel-shaped wooden mallet striker head pointing left (-X) toward hanging specimen
    var mHead = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.62, 24), malletHeadMat);
    mHead.rotation.z = Math.PI / 2;
    mHead.position.set(-0.08, 1.64, 0);
    mHead.castShadow = true;
    sonMalletPivot.add(mHead);

    // Rounded end caps on mallet head
    [-0.39, 0.23].forEach(function (ex) {
      var cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), malletHeadMat);
      cap.scale.set(0.45, 1, 1);
      cap.position.set(ex, 1.64, 0);
      sonMalletPivot.add(cap);
    });

    sonHoverMat = new THREE.MeshBasicMaterial({ color: 0xffc20e, transparent: true, opacity: 0, side: THREE.DoubleSide });
    var mRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 28), sonHoverMat);
    mRing.rotation.y = Math.PI / 2;
    mRing.position.set(-0.46, 1.64, 0);
    sonMalletPivot.add(mRing);

    var mHit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.8), new THREE.MeshBasicMaterial({ visible: false }));
    mHit.position.set(0, 1.0, 0);
    sonMalletPivot.add(mHit);
    sonMalletPivot.traverse(function (o) { o.userData.interactive = 'mallet'; });

    g.add(sonMalletPivot);
    return g;
  }

  function syncSonoritySpecimen() {
    var cur = state.sonority.sample;
    Object.keys(sonSampleMeshes).forEach(function (k) {
      sonSampleMeshes[k].visible = (k === cur);
    });
  }

  function triggerMalletStrike() {
    var st = state.sonority;
    if (st.striking) return;
    if (st.soundOn) preloadSonorityBuffers();
    st.striking = true;
    st.strikeT = 0;
    st.impacted = false;
  }

  function applySonorityImpact() {
    var st = state.sonority;
    var smp = SON_SAMPLES[st.sample];
    st.lastStruck = true;
    st.ringPhase = 0;
    st.ringAmp = smp.isMetal ? 1.0 : 0.16;

    // Launch expanding 3D sound-wave rings
    sonWaveRings.forEach(function (w, idx) {
      if (smp.isMetal) {
        w.age = -idx * 0.16;
        w.maxAge = 1.45;
        w.metal = true;
        w.mat.color.setHex(0xffc20e);
      } else {
        w.age = idx === 0 ? 0 : -99;
        w.maxAge = 0.35;
        w.metal = false;
        w.mat.color.setHex(0x94a3b8);
      }
    });

    playSonoritySound(st.sample);

    st.testedKinds[smp.isMetal ? 'metal' : 'nonmetal'] = true;
    var obs = smp.isMetal ? 'Ringing bell tone' : 'Dull thud';
    var prop = smp.isMetal ? 'Sonorous' : 'Non-sonorous';
    if (!st.log.find(function (r) { return r.key === st.sample; })) {
      st.log.unshift({ key: st.sample, name: smp.name, obs: obs, prop: prop });
    }
    updateSonorityUI();
  }

  function updateSonorityUI() {
    var st = state.sonority;
    var smp = SON_SAMPLES[st.sample];
    LAB.$('son-cur').textContent = smp.name;
    var resEl = LAB.$('son-result');
    if (st.lastStruck) {
      LAB.$('son-tone').textContent = smp.isMetal ? 'Clear ringing chime!' : 'Short muted thud';
      LAB.$('son-sustain').textContent = smp.isMetal ? 'Long (strong sound waves)' : 'Very brief (no ringing)';
      resEl.textContent = smp.isMetal ? 'Sonorous (Metal)' : 'Non-sonorous';
      resEl.className = smp.isMetal ? 'neg' : 'pos';
      LAB.$('son-explain').innerHTML = (smp.isMetal ? '<b>' + smp.name + '</b> is <b>sonorous</b>! ' : '<b>' + smp.name + '</b> is <b>non-sonorous</b>! ') + smp.desc;
    } else {
      LAB.$('son-tone').textContent = 'Not struck yet';
      LAB.$('son-sustain').textContent = '—';
      resEl.textContent = 'Strike to test';
      resEl.className = '';
      LAB.$('son-explain').innerHTML = '<b>Sonority</b> is the property of producing a deep, ringing sound when struck. Click the 3D wooden mallet to tap the <b>' + smp.name.toLowerCase() + '</b>.';
    }
    LAB.$('son-sound').textContent = st.soundOn ? 'Sound: On' : 'Sound: Muted';
    LAB.$('son-table').innerHTML = renderLog(st.log, 'No sonority tests recorded yet.');
    var kinds = Object.keys(st.testedKinds).length;
    LAB.steps('son-steps', kinds >= 2 ? 3 : (st.lastStruck ? 2 : 1));
    if (activeTab === 'sonority' && chipEl) {
      chipEl.textContent = 'Click 3D wooden mallet to strike';
    }
  }

  /* ───────────────────────── TAB 4: Conduction (3D Electric Circuit + Bulb + Current Beads) ───────────────────────── */
  function makeBatteryLabelTex() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#0f294a';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#ffc20e';
    ctx.fillRect(0, 0, 120, 256);
    ctx.fillStyle = '#002147';
    ctx.font = '800 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', 60, 128);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 44px system-ui, sans-serif';
    ctx.fillText('3V CELL', 300, 110);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.fillText('DC LAB BATTERY', 300, 165);
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  function buildConductionApparatus() {
    var g = new THREE.Group();

    var darkPlastic = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.12 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.70, roughness: 0.25 });
    var copperWireMat = new THREE.MeshStandardMaterial({ color: 0xc86432, metalness: 0.65, roughness: 0.30 });
    var porcelainMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.05 });

    // Clean insulated circuit board mat sitting on wooden bench (y = 0)
    var board = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.10, 3.65),
      new THREE.MeshStandardMaterial({ color: 0xdfe7f0, roughness: 0.62, metalness: 0.04 })
    );
    board.position.y = 0.05;
    board.receiveShadow = true; board.castShadow = true;
    g.add(board);

    // 1. Battery Holder + 3V Cylindrical Cell at back-left (-1.75, z = -0.95)
    var batGroup = new THREE.Group();
    batGroup.position.set(-1.75, 0.10, -0.95);

    var cradle = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 0.78), darkPlastic);
    cradle.position.y = 0.12;
    cradle.castShadow = true;
    batGroup.add(cradle);

    var cell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 1.48, 28),
      new THREE.MeshStandardMaterial({ map: makeBatteryLabelTex(), roughness: 0.35, metalness: 0.15 })
    );
    cell.rotation.z = Math.PI / 2;
    cell.position.y = 0.44;
    cell.castShadow = true;
    batGroup.add(cell);

    // Positive nub on left (-X)
    var posCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.10, 18), brassMat);
    posCap.rotation.z = Math.PI / 2;
    posCap.position.set(-0.78, 0.44, 0);
    batGroup.add(posCap);

    // Terminal posts on cradle ends
    [-0.90, 0.90].forEach(function (tx) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 14), brassMat);
      post.position.set(tx, 0.26, 0);
      batGroup.add(post);
    });
    g.add(batGroup);

    // 2. Clickable Knife Switch at front-left (-1.65, z = +0.98)
    var swBase = new THREE.Group();
    swBase.position.set(-1.65, 0.10, 0.98);
    var swPlate = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.12, 0.62), darkPlastic);
    swPlate.position.y = 0.06;
    swPlate.castShadow = true;
    swBase.add(swPlate);

    [-0.46, 0.46].forEach(function (sx) {
      var jaw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.18), brassMat);
      jaw.position.set(sx, 0.22, 0);
      jaw.castShadow = true;
      swBase.add(jaw);
    });

    // Pivoting brass blade + red insulated handle
    conSwitchPivot = new THREE.Group();
    conSwitchPivot.position.set(-0.46, 0.28, 0);
    conSwitchPivot.rotation.z = 0.72; // open upward

    var blade = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.09), brassMat);
    blade.position.x = 0.48;
    blade.castShadow = true;
    conSwitchPivot.add(blade);

    var swHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.065, 0.34, 16),
      new THREE.MeshStandardMaterial({ color: 0xdc143c, roughness: 0.38, metalness: 0.08 })
    );
    swHandle.rotation.z = Math.PI / 2;
    swHandle.position.x = 1.08;
    swHandle.castShadow = true;
    conSwitchPivot.add(swHandle);

    conHoverMat = new THREE.MeshBasicMaterial({ color: 0xffc20e, transparent: true, opacity: 0, side: THREE.DoubleSide });
    var swRing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.20, 24), conHoverMat);
    swRing.rotation.x = Math.PI / 2;
    swRing.position.set(1.08, 0.10, 0);
    conSwitchPivot.add(swRing);

    swBase.add(conSwitchPivot);

    var swHit = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.15, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    swHit.position.set(0.1, 0.5, 0);
    swBase.add(swHit);
    swBase.traverse(function (o) { o.userData.interactive = 'switch'; });
    g.add(swBase);

    // 3. 3D Glass Light Bulb in porcelain/brass holder at back-right (+1.65, z = -0.95)
    var bulbGroup = new THREE.Group();
    bulbGroup.position.set(1.65, 0.10, -0.95);

    var holderBase = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.60, 0.22, 28), porcelainMat);
    holderBase.position.y = 0.11;
    holderBase.castShadow = true; holderBase.receiveShadow = true;
    bulbGroup.add(holderBase);

    var screwSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.36, 24), brassMat);
    screwSocket.position.y = 0.38;
    screwSocket.castShadow = true;
    bulbGroup.add(screwSocket);

    // Filament posts + glowing tungsten coil
    [-0.08, 0.08].forEach(function (fx) {
      var fPost = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), brassMat);
      fPost.position.set(fx, 0.74, 0);
      bulbGroup.add(fPost);
    });
    conFilamentMat = new THREE.MeshStandardMaterial({
      color: 0x525d6e,
      emissive: 0xffd13b,
      emissiveIntensity: 0,
      roughness: 0.3,
      metalness: 0.5
    });
    var filament = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.022, 10, 24, Math.PI), conFilamentMat);
    filament.position.y = 0.94;
    bulbGroup.add(filament);

    // Clear glass bulb globe (LatheGeometry)
    var bulbPts = [
      new THREE.Vector2(0.22, 0.52),
      new THREE.Vector2(0.28, 0.66),
      new THREE.Vector2(0.44, 0.92),
      new THREE.Vector2(0.45, 1.12),
      new THREE.Vector2(0.36, 1.32),
      new THREE.Vector2(0.18, 1.44),
      new THREE.Vector2(0.001, 1.47)
    ];
    var bulbGlass = new THREE.Mesh(
      new THREE.LatheGeometry(bulbPts, 32),
      new THREE.MeshStandardMaterial({
        color: 0xf8fbff,
        roughness: 0.08,
        metalness: 0.12,
        transparent: true,
        opacity: 0.36,
        depthWrite: false
      })
    );
    bulbGlass.renderOrder = 4;
    bulbGroup.add(bulbGlass);

    // Soft glowing aura inside/around bulb when lit
    conHaloMat = new THREE.MeshBasicMaterial({
      color: 0xffe066,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    conHaloMesh = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), conHaloMat);
    conHaloMesh.position.y = 1.02;
    conHaloMesh.renderOrder = 5;
    bulbGroup.add(conHaloMesh);

    conBulbLight = new THREE.PointLight(0xffd24c, 0, 6.2, 1.4);
    conBulbLight.position.set(0, 1.10, 0);
    bulbGroup.add(conBulbLight);

    // Bulb socket terminals
    [-0.56, 0.56].forEach(function (bx) {
      var bt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 14), brassMat);
      bt.position.set(bx, 0.20, 0);
      bulbGroup.add(bt);
    });
    g.add(bulbGroup);

    // 4. Test Rod Clip Station at front-right (+1.20, z = +0.98)
    var clipLeftX = 0.28, clipRightX = 2.12, clipZ = 0.98;
    [clipLeftX, clipRightX].forEach(function (cx) {
      var postBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.16, 18), darkPlastic);
      postBase.position.set(cx, 0.18, clipZ);
      postBase.castShadow = true;
      g.add(postBase);

      var clipJaw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.26), brassMat);
      clipJaw.position.set(cx, 0.42, clipZ);
      clipJaw.castShadow = true;
      g.add(clipJaw);
    });

    // Swappable test rod spanning cleanly between the two brass clips
    conRodMat = new THREE.MeshStandardMaterial({ color: 0xd47644, metalness: 0.78, roughness: 0.22 });
    conRodMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 1.88, 24), conRodMat);
    conRodMesh.rotation.z = Math.PI / 2;
    conRodMesh.position.set((clipLeftX + clipRightX) * 0.5, 0.46, clipZ);
    conRodMesh.castShadow = true;
    g.add(conRodMesh);

    // 5. Smooth copper wires connecting the entire closed loop
    var wirePaths = [
      // Battery + (-2.65, 0.28, -0.95) -> Switch left (-2.11, 0.28, 0.98)
      [new THREE.Vector3(-2.65, 0.26, -0.95), new THREE.Vector3(-2.78, 0.22, 0.0), new THREE.Vector3(-2.60, 0.22, 0.98), new THREE.Vector3(-2.11, 0.26, 0.98)],
      // Switch right (-1.19, 0.28, 0.98) -> Clip left (0.28, 0.38, 0.98)
      [new THREE.Vector3(-1.19, 0.26, 0.98), new THREE.Vector3(-0.45, 0.22, 1.04), new THREE.Vector3(0.28, 0.36, 0.98)],
      // Clip right (2.12, 0.38, 0.98) -> Bulb right (2.21, 0.28, -0.95)
      [new THREE.Vector3(2.12, 0.36, 0.98), new THREE.Vector3(2.68, 0.22, 0.95), new THREE.Vector3(2.74, 0.22, -0.05), new THREE.Vector3(2.60, 0.22, -0.95), new THREE.Vector3(2.21, 0.26, -0.95)],
      // Bulb left (1.09, 0.28, -0.95) -> Battery - (-0.85, 0.28, -0.95)
      [new THREE.Vector3(1.09, 0.26, -0.95), new THREE.Vector3(0.12, 0.22, -1.04), new THREE.Vector3(-0.85, 0.26, -0.95)]
    ];

    wirePaths.forEach(function (pts) {
      var curve = new THREE.CatmullRomCurve3(pts);
      var tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.036, 10, false), copperWireMat);
      tube.castShadow = true;
      g.add(tube);
    });

    // Continuous closed loop curve for flowing golden current beads
    conWireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.65, 0.28, -0.95),
      new THREE.Vector3(-2.76, 0.24,  0.00),
      new THREE.Vector3(-2.55, 0.24,  0.98),
      new THREE.Vector3(-1.65, 0.30,  0.98),
      new THREE.Vector3(-0.45, 0.24,  1.02),
      new THREE.Vector3( 0.28, 0.46,  0.98),
      new THREE.Vector3( 1.20, 0.46,  0.98),
      new THREE.Vector3( 2.12, 0.46,  0.98),
      new THREE.Vector3( 2.70, 0.24,  0.88),
      new THREE.Vector3( 2.72, 0.24, -0.05),
      new THREE.Vector3( 2.55, 0.24, -0.95),
      new THREE.Vector3( 1.65, 0.32, -0.95),
      new THREE.Vector3( 0.12, 0.24, -1.02),
      new THREE.Vector3(-0.85, 0.28, -0.95),
      new THREE.Vector3(-1.75, 0.44, -0.95)
    ], true);

    var beadGeo = new THREE.SphereGeometry(0.068, 12, 12);
    var beadMat = new THREE.MeshBasicMaterial({ color: 0xffd633 });
    for (var b = 0; b < 18; b++) {
      var bm = new THREE.Mesh(beadGeo, beadMat);
      bm.visible = false;
      g.add(bm);
      conBeads.push(bm);
    }

    return g;
  }

  function syncConductionVisual() {
    var st = state.conduction;
    var smp = CON_SAMPLES[st.sample];
    conRodMat.color.setHex(smp.hex);
    conRodMat.metalness = smp.metal;
    conRodMat.roughness = smp.rough;
  }

  function toggleConductionSwitch(forceClosed) {
    var st = state.conduction;
    st.closed = forceClosed !== undefined ? forceClosed : !st.closed;
    if (st.closed) {
      var smp = CON_SAMPLES[st.sample];
      var kind = smp.isException ? 'exception' : (smp.conducts ? 'metal' : 'insulator');
      st.testedKinds[kind] = true;
      var obs = smp.conducts ? 'Bulb glows' : 'Bulb off';
      var prop = smp.isException ? 'Conductor (exception)' : (smp.conducts ? 'Conductor' : 'Insulator');
      if (!st.log.find(function (r) { return r.key === st.sample; })) {
        st.log.unshift({ key: st.sample, name: smp.name, obs: obs, prop: prop });
      }
    }
    updateConductionUI();
  }

  function updateConductionUI() {
    var st = state.conduction;
    var smp = CON_SAMPLES[st.sample];
    LAB.$('con-cur').textContent = smp.name;
    LAB.$('con-switch').textContent = st.closed ? 'Closed (ON)' : 'Open (OFF)';
    LAB.$('con-test').textContent = st.closed ? 'Open switch' : 'Test circuit';

    var bulbEl = LAB.$('con-bulb');
    var resEl = LAB.$('con-result');
    if (!st.closed) {
      bulbEl.textContent = 'Off (switch open)'; bulbEl.className = '';
      resEl.textContent = 'Close switch to test'; resEl.className = '';
      LAB.$('con-explain').innerHTML = 'An electric circuit needs a complete path of conducting material. Press <b>Test circuit</b> (or click the 3D knife switch) to test <b>' + smp.name + '</b>.';
    } else if (smp.conducts) {
      bulbEl.textContent = 'Glowing brightly!'; bulbEl.className = 'neg';
      resEl.textContent = smp.isException ? 'Conductor (Non-metal exception!)' : 'Good Conductor (Metal)';
      resEl.className = 'neg';
      LAB.$('con-explain').innerHTML = smp.desc;
    } else {
      bulbEl.textContent = 'Off (no current)'; bulbEl.className = 'pos';
      resEl.textContent = 'Insulator (Non-metal)';
      resEl.className = 'pos';
      LAB.$('con-explain').innerHTML = smp.desc;
    }

    LAB.$('con-table').innerHTML = renderLog(st.log, 'No circuit tests recorded yet.');
    var kinds = Object.keys(st.testedKinds).length;
    LAB.steps('con-steps', kinds >= 3 ? 3 : (st.closed ? 2 : 1));
    if (activeTab === 'conduction' && chipEl) {
      chipEl.textContent = st.closed ? (smp.conducts ? 'Circuit complete — bulb lit!' : 'No current — insulator') : 'Click 3D switch to test circuit';
    }
  }

  /* ───────────────────────── Shared Table Renderer ───────────────────────── */
  function renderLog(arr, emptyTxt) {
    if (!arr.length) return '<span class="sub">' + emptyTxt + '</span>';
    var rows = arr.map(function (r) {
      return '<tr><td>' + r.name + '</td><td><b>' + r.obs + '</b></td><td>' + r.prop + '</td></tr>';
    }).join('');
    return '<table><thead><tr><th>Sample</th><th>Observed</th><th>Property</th></tr></thead><tbody>' + rows + '</tbody></table>';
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

  function hitTestInteractive(clientX, clientY) {
    if (!canvas3d || !camera) return null;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    var target = null;
    if (activeTab === 'malleability') target = hammerPivot;
    else if (activeTab === 'ductility') target = ducRightCarriage;
    else if (activeTab === 'sonority') target = sonMalletPivot;
    else if (activeTab === 'conduction') target = conGroup;

    if (!target) return null;
    var hits = raycaster.intersectObject(target, true);
    for (var i = 0; i < hits.length; i++) {
      if (hits[i].object.userData && hits[i].object.userData.interactive) {
        return hits[i].object.userData.interactive;
      }
    }
    return null;
  }

  function resize3D() {
    if (!canvas3d || !renderer || !camera) return;
    var r = canvas3d.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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
    scene.background = new THREE.Color(0xeaf0f7);
    scene.fog = new THREE.Fog(0xeaf0f7, 16, 30);

    camera = new THREE.PerspectiveCamera(38, 1.35, 0.1, 60);

    // Studio lighting
    scene.add(new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 0.94));

    var keyLight = new THREE.DirectionalLight(0xfffaf2, 1.10);
    keyLight.position.set(4.8, 9.5, 6.2);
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
    fillLight.position.set(-5.8, 5.2, 4.2);
    scene.add(fillLight);

    var rimLight = new THREE.DirectionalLight(0xffffff, 0.28);
    rimLight.position.set(0, 5.5, -5.2);
    scene.add(rimLight);

    // Nano Banana textures with immediate procedural fallbacks
    var woodPair        = loadTexturePair('textures/wood-albedo.jpg',         makeFallbackWood,       1, 1);
    var wallPair        = loadTexturePair('textures/wall-albedo.jpg',         makeFallbackWall,       4, 2);
    var hammerWoodPair  = loadTexturePair('textures/hammer-wood-albedo.jpg',  makeFallbackHammerWood, 1, 1);
    var hammerSteelPair = loadTexturePair('textures/hammer-steel-albedo.jpg', makeFallbackSteel,      1, 1);

    scene.add(buildStudioBackdrop(wallPair));
    scene.add(buildWoodenTable(woodPair));

    malGroup = buildMalleabilityApparatus(hammerWoodPair, hammerSteelPair);
    ducGroup = buildDuctilityApparatus(hammerSteelPair);
    sonGroup = buildSonorityApparatus(woodPair, hammerWoodPair);
    conGroup = buildConductionApparatus();

    scene.add(malGroup);
    scene.add(ducGroup);
    scene.add(sonGroup);
    scene.add(conGroup);

    syncMalleabilityVisual();
    syncDuctilityVisual();
    syncSonoritySpecimen();
    syncConductionVisual();

    // Pointer interaction: click interactive 3D tool or drag empty space to orbit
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
      var hit = hitTestInteractive(ev.clientX, ev.clientY);
      pointerMode = hit ? ('hit:' + hit) : 'orbit';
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
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / d), 5.0, 13.5);
          pinchDist0 = d;
        }
        return;
      }
      if (pointerMode && pointerMode.indexOf('hit:') === 0) {
        if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) >= 8) {
          pointerMode = 'orbit';
        }
      }
      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX;
        lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.18, 1.18);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0068,  0.38, 1.38);
      } else if (!pointerMode) {
        hoveredInteractive = hitTestInteractive(ev.clientX, ev.clientY);
        canvas3d.style.cursor = hoveredInteractive ? 'pointer' : 'grab';
      }
    });

    function endPtr(ev) {
      var clickedHit = (pointerMode && pointerMode.indexOf('hit:') === 0 &&
        Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) < 8)
        ? pointerMode.slice(4) : null;
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;

      if (clickedHit === 'hammer') triggerHammerStrike();
      else if (clickedHit === 'clamp') {
        if (state.ductility.pull >= 0.98 || state.ductility.snapped) {
          state.ductility.pull = 0; state.ductility.snapped = false;
          if (ducSliderSetter) ducSliderSetter(0);
        }
        state.ductility.autoPull = true;
      }
      else if (clickedHit === 'mallet') triggerMalletStrike();
      else if (clickedHit === 'switch') toggleConductionSwitch();
    }

    canvas3d.addEventListener('pointerup', endPtr);
    canvas3d.addEventListener('pointercancel', endPtr);
    canvas3d.addEventListener('pointerleave', function () {
      if (!pointerMode) { hoveredInteractive = null; canvas3d.style.cursor = 'grab'; }
    });

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius * (1 + Math.sign(ev.deltaY) * 0.08), 5.0, 13.5);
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

    // 1. Malleability animation
    if (activeTab === 'malleability') {
      var ms = state.malleability;
      if (ms.animating) {
        ms.animT += dt;
        var ang;
        if (ms.animT < 0.14) {
          // Wind up slightly higher
          ang = HAMMER_REST_ANG - 0.16 * (ms.animT / 0.14);
        } else if (ms.animT < 0.25) {
          // Fast downward swing onto anvil
          var u = (ms.animT - 0.14) / 0.11;
          ang = (HAMMER_REST_ANG - 0.16) * (1 - u * u);
        } else if (ms.animT < 0.56) {
          if (!ms.impacted) {
            ms.impacted = true;
            applyHammerImpact();
          }
          // Smooth rebound back to rest
          var r = easeOutCubic((ms.animT - 0.25) / 0.31);
          ang = HAMMER_REST_ANG * r;
        } else {
          ang = HAMMER_REST_ANG;
          ms.animating = false;
        }
        hammerPivot.rotation.z = ang;
      }

      // Shattered fragment physics
      if (ms.shattered) {
        malFragments.forEach(function (f) {
          if (f.settled) return;
          f.vy -= 11.5 * dt;
          f.mesh.position.x += f.vx * dt;
          f.mesh.position.y += f.vy * dt;
          f.mesh.position.z += f.vz * dt;
          f.mesh.rotation.x += f.rx * dt;
          f.mesh.rotation.z += f.rz * dt;
          var onAnvil = Math.abs(f.mesh.position.x - ANVIL_X) < 1.04 && Math.abs(f.mesh.position.z) < 0.58;
          var floorY = onAnvil ? (ANVIL_TOP_Y + 0.055) : 0.055;
          if (f.mesh.position.y <= floorY) {
            f.mesh.position.y = floorY;
            f.vy = -f.vy * 0.22;
            f.vx *= 0.52;
            f.vz *= 0.52;
            if (Math.abs(f.vy) < 0.18 && Math.hypot(f.vx, f.vz) < 0.12) f.settled = true;
          }
        });
      }

      // Metal impact sparks
      malSparks.forEach(function (sp) {
        if (sp.life <= 0) return;
        sp.life -= dt;
        sp.vy -= 9.5 * dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.mesh.scale.setScalar(Math.max(0.01, sp.life * 2.2));
        if (sp.life <= 0) sp.mesh.visible = false;
      });

      var hGlow = (hoveredInteractive === 'hammer' && !ms.animating) ? 0.65 : 0;
      hammerHoverMat.opacity += (hGlow - hammerHoverMat.opacity) * Math.min(1, dt * 12);
    }

    // 2. Ductility animation
    if (activeTab === 'ductility') {
      var ds = state.ductility;
      if (ds.autoPull) {
        var nextPull = Math.min(1, ds.pull + dt * 0.72);
        ds.pull = nextPull;
        if (ducSliderSetter) ducSliderSetter(Math.round(nextPull * 100));
        syncDuctilityVisual();
        recordDuctilityIfDone();
        updateDuctilityUI();
        if (nextPull >= 1 || (!DUC_SAMPLES[ds.sample].isMetal && nextPull >= 0.42)) {
          ds.autoPull = false;
        }
      }

      ducDust.forEach(function (d) {
        if (d.life <= 0) return;
        d.life -= dt;
        d.vy -= 9.8 * dt;
        d.mesh.position.x += d.vx * dt;
        d.mesh.position.y += d.vy * dt;
        d.mesh.position.z += d.vz * dt;
        if (d.mesh.position.y < 0.25) {
          d.mesh.position.y = 0.25;
          d.vy = 0; d.vx *= 0.6; d.vz *= 0.6;
        }
        if (d.life <= 0) d.mesh.visible = false;
      });

      var dGlow = hoveredInteractive === 'clamp' ? 0.65 : 0;
      ducHoverMat.opacity += (dGlow - ducHoverMat.opacity) * Math.min(1, dt * 12);
    }

    // 3. Sonority animation
    if (activeTab === 'sonority') {
      var ss = state.sonority;
      if (ss.striking) {
        ss.strikeT += dt;
        var mAng;
        if (ss.strikeT < 0.14) {
          // Pull mallet back right
          mAng = -0.28 - 0.34 * (ss.strikeT / 0.14);
        } else if (ss.strikeT < 0.25) {
          // Swing swiftly left (+Z rotation moves +Y head toward -X)
          var u = (ss.strikeT - 0.14) / 0.11;
          mAng = -0.62 + 1.48 * u * u;
        } else if (ss.strikeT < 0.56) {
          if (!ss.impacted) {
            ss.impacted = true;
            applySonorityImpact();
          }
          var r = easeOutCubic((ss.strikeT - 0.25) / 0.31);
          mAng = 0.86 + (-0.28 - 0.86) * r;
        } else {
          mAng = -0.28;
          ss.striking = false;
        }
        sonMalletPivot.rotation.z = mAng;
      }

      // Hanging specimen oscillation
      if (ss.ringAmp > 0.002) {
        ss.ringPhase += dt * (SON_SAMPLES[ss.sample].isMetal ? 26 : 12);
        ss.ringAmp *= Math.exp(-dt * (SON_SAMPLES[ss.sample].isMetal ? 1.55 : 6.5));
        sonHangPivot.rotation.z = Math.sin(ss.ringPhase * 0.28) * ss.ringAmp * 0.14;
        sonHangPivot.position.x = -0.35 + Math.sin(ss.ringPhase) * ss.ringAmp * 0.018;
      } else {
        sonHangPivot.rotation.z = 0;
        sonHangPivot.position.x = -0.35;
      }

      // Expanding 3D sound-wave rings
      sonWaveRings.forEach(function (w) {
        if (w.age < -50) { w.mesh.visible = false; return; }
        w.age += dt;
        if (w.age >= 0 && w.age <= w.maxAge) {
          var p = w.age / w.maxAge;
          w.mesh.visible = true;
          var sc = w.metal ? (0.8 + p * 4.4) : (0.7 + p * 0.9);
          w.mesh.scale.set(sc, sc, 1);
          w.mat.opacity = (1 - p) * (w.metal ? 0.82 : 0.35);
        } else {
          w.mesh.visible = false;
          if (w.age > w.maxAge) w.age = -99;
        }
      });

      var sGlow = (hoveredInteractive === 'mallet' && !ss.striking) ? 0.65 : 0;
      sonHoverMat.opacity += (sGlow - sonHoverMat.opacity) * Math.min(1, dt * 12);
    }

    // 4. Conduction animation
    if (activeTab === 'conduction') {
      var cs = state.conduction;
      var smp = CON_SAMPLES[cs.sample];
      var targetSw = cs.closed ? 1 : 0;
      cs.switchAnim += (targetSw - cs.switchAnim) * Math.min(1, dt * 12);
      conSwitchPivot.rotation.z = 0.72 * (1 - cs.switchAnim);

      var litTarget = (cs.closed && smp.conducts) ? smp.brightness : 0;
      cs.glow += (litTarget - cs.glow) * Math.min(1, dt * 8);

      conFilamentMat.emissiveIntensity = cs.glow * 3.2;
      conHaloMat.opacity = cs.glow * 0.42;
      conBulbLight.intensity = cs.glow * 2.8;

      if (cs.glow > 0.08 && conWireCurve) {
        cs.beadPhase = (cs.beadPhase + dt * 0.24 * cs.glow) % 1;
        for (var i = 0; i < conBeads.length; i++) {
          var t = (cs.beadPhase + i / conBeads.length) % 1;
          var pt = conWireCurve.getPointAt(t);
          conBeads[i].position.copy(pt);
          conBeads[i].visible = true;
          conBeads[i].scale.setScalar(0.6 + 0.4 * cs.glow);
        }
      } else {
        for (var j = 0; j < conBeads.length; j++) conBeads[j].visible = false;
      }

      var cGlow = hoveredInteractive === 'switch' ? 0.65 : 0;
      conHoverMat.opacity += (cGlow - conHoverMat.opacity) * Math.min(1, dt * 12);
    }

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  /* ───────────────────────── Tab Switching & Mounting Shared 3D Canvas ───────────────────────── */
  function activateTab(tabKey) {
    init3DOnce();
    if (activeTab === 'sonority' && tabKey !== 'sonority') stopSonoritySound();
    activeTab = tabKey;

    var stage = LAB.$('stage-' + tabKey);
    if (stage && canvas3d.parentNode !== stage) {
      stage.insertBefore(canvas3d, stage.firstChild);
      stage.appendChild(chipEl);
      stage.appendChild(toolsEl);
    }

    malGroup.visible = (tabKey === 'malleability');
    ducGroup.visible = (tabKey === 'ductility');
    sonGroup.visible = (tabKey === 'sonority');
    conGroup.visible = (tabKey === 'conduction');

    if (tabKey === 'malleability') { syncMalleabilityVisual(); updateMalleabilityUI(); }
    else if (tabKey === 'ductility') { syncDuctilityVisual(); updateDuctilityUI(); }
    else if (tabKey === 'sonority') { syncSonoritySpecimen(); updateSonorityUI(); }
    else if (tabKey === 'conduction') { syncConductionVisual(); updateConductionUI(); }

    resize3D();
  }

  /* ───────────────────────── Wire Controls & Register 4 Tabs ───────────────────────── */
  LAB.register('malleability', {
    init: function () {
      init3DOnce();
      LAB.seg('mal-sample', function (v) {
        var st = state.malleability;
        st.sample = v;
        st.strikes = 0;
        st.shattered = false;
        st.animating = false;
        hammerPivot.rotation.z = HAMMER_REST_ANG;
        syncMalleabilityVisual();
        updateMalleabilityUI();
      });
      LAB.$('mal-strike').addEventListener('click', triggerHammerStrike);
      LAB.$('mal-reset').addEventListener('click', function () {
        var st = state.malleability;
        st.strikes = 0;
        st.shattered = false;
        st.animating = false;
        hammerPivot.rotation.z = HAMMER_REST_ANG;
        syncMalleabilityVisual();
        updateMalleabilityUI();
      });
      LAB.$('mal-clear').addEventListener('click', function () {
        var st = state.malleability;
        st.strikes = 0;
        st.shattered = false;
        st.animating = false;
        st.testedKinds = {};
        st.log = [];
        hammerPivot.rotation.z = HAMMER_REST_ANG;
        syncMalleabilityVisual();
        updateMalleabilityUI();
      });
      updateMalleabilityUI();
    },
    show: function () { activateTab('malleability'); },
    frame: step3D
  });

  LAB.register('ductility', {
    init: function () {
      init3DOnce();
      LAB.seg('duc-sample', function (v) {
        var st = state.ductility;
        st.sample = v;
        st.pull = 0;
        st.snapped = false;
        st.autoPull = false;
        if (ducSliderSetter) ducSliderSetter(0);
        syncDuctilityVisual();
        updateDuctilityUI();
      });
      ducSliderSetter = LAB.range('duc-pull', function (v) { return Math.round(v) + '%'; }, function (v) {
        var st = state.ductility;
        st.pull = v / 100;
        if (v < 26) st.snapped = false;
        syncDuctilityVisual();
        recordDuctilityIfDone();
        updateDuctilityUI();
      });
      LAB.$('duc-go').addEventListener('click', function () {
        var st = state.ductility;
        if (st.pull >= 0.98 || st.snapped) {
          st.pull = 0;
          st.snapped = false;
          if (ducSliderSetter) ducSliderSetter(0);
        }
        st.autoPull = true;
      });
      LAB.$('duc-reset').addEventListener('click', function () {
        var st = state.ductility;
        st.pull = 0;
        st.snapped = false;
        st.autoPull = false;
        st.testedKinds = {};
        st.log = [];
        if (ducSliderSetter) ducSliderSetter(0);
        syncDuctilityVisual();
        updateDuctilityUI();
      });
      updateDuctilityUI();
    },
    show: function () { activateTab('ductility'); },
    frame: step3D
  });

  LAB.register('sonority', {
    init: function () {
      init3DOnce();
      LAB.seg('son-sample', function (v) {
        var st = state.sonority;
        stopSonoritySound();
        st.sample = v;
        st.lastStruck = false;
        st.ringAmp = 0;
        sonWaveRings.forEach(function (w) { w.age = -99; w.mesh.visible = false; });
        syncSonoritySpecimen();
        updateSonorityUI();
      });
      LAB.$('son-strike').addEventListener('click', triggerMalletStrike);
      LAB.$('son-sound').addEventListener('click', function () {
        state.sonority.soundOn = !state.sonority.soundOn;
        if (!state.sonority.soundOn) stopSonoritySound();
        else preloadSonorityBuffers();
        updateSonorityUI();
      });
      LAB.$('son-reset').addEventListener('click', function () {
        var st = state.sonority;
        stopSonoritySound();
        st.lastStruck = false;
        st.ringAmp = 0;
        st.testedKinds = {};
        st.log = [];
        sonWaveRings.forEach(function (w) { w.age = -99; w.mesh.visible = false; });
        updateSonorityUI();
      });
      updateSonorityUI();
    },
    show: function () { activateTab('sonority'); },
    frame: step3D
  });

  LAB.register('conduction', {
    init: function () {
      init3DOnce();
      LAB.seg('con-sample', function (v) {
        var st = state.conduction;
        st.sample = v;
        st.closed = false;
        syncConductionVisual();
        updateConductionUI();
      });
      LAB.$('con-test').addEventListener('click', function () { toggleConductionSwitch(); });
      LAB.$('con-reset').addEventListener('click', function () {
        var st = state.conduction;
        st.closed = false;
        st.testedKinds = {};
        st.log = [];
        syncConductionVisual();
        updateConductionUI();
      });
      updateConductionUI();
    },
    show: function () { activateTab('conduction'); },
    frame: step3D
  });
})();
