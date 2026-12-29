/* What forces do (Class 8, Physics, Chapter 5): start and stop a loaded cart, kick a rolling ball into a goal, press clay, sponge and spring, balance a tug of war, and steer a hover puck in five missions. */
/* ===== models/people ===== */
/* LAB.person(parent, { shirt, trousers, skin, hair, height (m), girl, shorts, sleeve, helmet, skates, shoe, band, wide }) -> group. The person faces +x; the soles stand on y = 0.
   Turn the group for other directions (rotation.y = Math.PI: faces -x; Math.PI / 2: faces -z; -Math.PI / 2: faces the viewer at +z).
   L is the person's left side: the far side (-z) when the person faces +x. R is the near side (+z).
   pose({ lean, armL, armR, elbowL, elbowR, legL, legR, kneeL, kneeR, head }) in radians, 0 = standing straight:
     lean > 0 bends forward · arm > 0 and leg > 0 swing forward · elbow > 0 lifts the lower arm forward · knee > 0 bends the shin back · head > 0 looks up.
     The lower foot always stays on y = 0. lift: v raises the whole person (a jump).
   Or give exact places, measured in the person's own frame for a height of 1.5 m: hands: [left, right], feet: [left, right] (ankles, .07 above the sole), hip: [x, y]. at(x, y, z) turns a point of the scene into that frame:
     p.position.set(...); p.pose({ hip: [0, .7], lean: .4, feet: [[-.2, .07, -.07], [.2, .07, .07]], hands: [p.at(...handle1), p.at(...handle2)] }). Length of an arm: .52, of a leg: .73. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, S = LAB.sdf, HP = Math.PI / 2, DOWN = new T.Vector3(0, -1, 0), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  /* Rounded bone from y = 0 to y = -L */
  const bone = (L, a, b) => K.once('pp-b' + [L, a, b], () => { const P = []; for (let i = 0; i <= 8; i++) { const q = -HP + i / 8 * HP; P.push([Math.max(0, b * Math.cos(q)), -L + b * Math.sin(q)]); } for (let i = 0; i <= 8; i++) { const q = i / 8 * HP; P.push([Math.max(0, a * Math.cos(q)), a * Math.sin(q)]); } return K.lathe(P, 20); });
  const geo = {
    torso: () => K.once('pp-torso', () => S.mesh((x, y, z) => S.smin(S.box(x, y, z, 0, .19, 0, .074, .2, .122, .06), S.cap(x, y, z, [0, .345, -.115], [0, .345, .115], .058), .06), [-.12, -.05, -.22], [.12, .45, .22], .0125)),
    hips: () => K.once('pp-hips', () => S.mesh((x, y, z) => S.box(x, y, z, 0, .005, 0, .078, .075, .122, .06), [-.12, -.12, -.17], [.12, .12, .17], .0125)),
    head: () => K.once('pp-head', () => S.mesh((x, y, z) => { let d = S.smin(S.ell(x, y, z, 0, .012, 0, .106, .122, .1), S.ell(x, y, z, .016, -.05, 0, .084, .072, .076), .05); d = S.smin(d, S.ell(x, y, z, .108, -.012, 0, .017, .016, .014), .018); d = S.smin(d, S.ell(x, y, Math.abs(z), -.004, -.008, .101, .02, .028, .012), .012); return S.smin(d, S.cap(x, y, z, [-.012, -.09, 0], [-.016, -.18, 0], .042), .03); }, [-.14, -.24, -.14], [.15, .16, .14], .0095)),
    hair: () => K.once('pp-hair', () => S.mesh((x, y, z) => S.smax(S.smax(S.ell(x, y, z, -.01, .022, 0, .119, .124, .112), x * .75 - y * .66 - .014 + .009 * Math.sin(z * 60), .014), -.085 - y, .02), [-.16, -.12, -.15], [.13, .17, .15], .0095)),
    plait: () => K.once('pp-plait', () => S.mesh((x, y, z) => { z = Math.abs(z); let d = 9; for (let i = 0; i < 6; i++) d = S.smin(d, S.ell(x, y, z, -.05 - .004 * i, -.05 - i * .03, .1 + .006 * i, .021 - i * .0012, .022, .021 - i * .0012), .008); return d; }, [-.12, -.27, -.18], [0, 0, .18], .008)),
    helmet: () => K.once('pp-helm', () => S.mesh((x, y, z) => S.smax(S.ell(x, y, z, -.006, .03, 0, .138, .134, .128), .03 - y + .22 * Math.max(0, -x), .02), [-.17, -.05, -.16], [.17, .19, .16], .0095)),
    shoe: () => K.once('pp-shoe', () => S.mesh((x, y, z) => S.smax(S.smin(S.ell(x, y, z, .055, -.045, 0, .095, .042, .04), S.cap(x, y, z, [-.012, .012, 0], [-.012, -.035, 0], .04, .043), .03), -.066 - y, .012), [-.09, -.09, -.07], [.18, .07, .07], .0095)),
    palm: () => K.once('pp-palm', () => S.mesh((x, y, z) => { const d = S.ell(x, y, z, 0, -.034, 0, .017, .044, .03); return S.smin(d, S.cap(x, y, z, [.012, -.018, .02], [.026, -.05, .024], .0095), .012); }, [-.04, -.1, -.05], [.06, .03, .06], .0065))
  };
  LAB.person = (parent, o = {}) => {
    const G = new T.Group(), A = new T.Group(); parent.add(G); G.add(A); A.scale.setScalar((o.height || 1.5) / 1.5);
    const skin = M.skin(o.skin || 0xb57a50), shirt = M.cloth(o.shirt || 0x2f6fd0), pants = M.cloth(o.trousers || 0x26364f), shoe = M.satin(o.shoe || 0xe8ecf0), hair = M.satin(o.hair || 0x1a120d), dark = M.satin(0x14100e);
    const L1 = .366, L2 = .366, A1 = .25, A2 = .27, SH = .345, SZ = .15, HZ = .068, w = o.wide || 1, tor = new T.Group(), hd = new T.Group();
    A.add(tor); tor.add(K.mesh(geo.torso(), shirt), K.mesh(geo.hips(), pants), hd); tor.children[0].scale.set(w, 1, w); tor.children[1].scale.set(w, 1, w); hd.position.set(.01, .555, 0);
    if (o.band) { const b = K.mesh(new T.CylinderGeometry(1, 1, .04, 48, 1, true), M.cloth(o.band), [0, .2, 0]); b.scale.set(.0785 * w, 1, .126 * w); tor.add(b); }
    hd.add(K.mesh(geo.head(), skin)); if (o.helmet) hd.add(K.mesh(geo.helmet(), M.paint(o.helmet === true ? 0xdc143c : o.helmet))); else hd.add(K.mesh(geo.hair(), hair)); if (o.girl) { hd.add(K.mesh(geo.plait(), hair)); for (const s of [-1, 1]) hd.add(K.mesh(new T.TorusGeometry(.016, .007, 8, 20).rotateX(HP), M.satin(0xe0344c), [-.072, -.205, s * .13], null, false)); }
    for (const s of [-1, 1]) { const e = K.mesh(new T.SphereGeometry(.0125, 16, 12), dark, [.0985, .012, s * .037], null, false); e.scale.set(.55, 1.25, 1); hd.add(e, K.mesh(new T.SphereGeometry(.0036, 8, 6), M.white(1.1), [.1062, .018, s * .037 + .003], null, false), K.mesh(K.tube([[.1, .044, s * .02], [.1015, .05, s * .037], [.093, .046, s * .055]], .0035, 10, 6), hair, null, null, false)); }
    hd.add(K.mesh(K.tube([[.0985, -.043, -.036], [.108, -.06, -.015], [.108, -.06, .015], [.0985, -.043, .036]], .005, 16, 6, false, .5), M.satin(0x7a2f2a), null, null, false));
    const limb = (L, a, b, m) => { const g = new T.Group(); g.add(K.mesh(bone(L, a, b), m)); A.add(g); return g; }, wear = (g, L, a, b, m) => g.add(K.mesh(bone(L, a, b), m));
    const arm = [0, 1].map(() => { const u = limb(A1, .04, .032, skin), f = limb(.235, .032, .024, skin); wear(u, o.sleeve ? A1 : .13, .05, o.sleeve ? .04 : .047, shirt); if (o.sleeve) wear(f, .2, .04, .033, shirt); f.add(K.mesh(geo.palm(), skin, [0, -.23, 0])); return { u, f }; });
    const leg = [0, 1].map(() => { const u = limb(L1, .068, .05, o.shorts ? skin : pants), f = limb(L2, .049, .035, o.shorts ? skin : pants), s = new T.Group(); if (o.shorts) wear(u, L1 * .62, .076, .07, pants); A.add(s); s.add(K.mesh(geo.shoe(), shoe)); if (o.skates) { const b = new K.Batch(); b.add(K.rbox(.21, .016, .05, .006, 1), M.steel(), [.03, -.072, 0]); for (const x of [-.055, .115]) for (const z of [-.028, .028]) b.add(K.zcyl(.028, .028, .022, 20), M.satin(0xffb52e), [x, -.102, z]).add(K.zcyl(.01, .01, .026, 12), M.steel(), [x, -.102, z]); b.build(s); } return { u, f, s }; });
    const sole = o.skates ? .13 : .068, u = V(), n = V(), put = (g, p, q) => { g.position.copy(p); g.quaternion.setFromUnitVectors(DOWN, u.copy(q).sub(p).normalize()); };
    /* two bones from p to q that bend towards the pole; returns the end that was reached */
    const two = (a, b, p, q, l1, l2, pole) => { const d = q.clone().sub(p), l = d.length() || 1e-3, D = K.clamp(l, .08, l1 + l2 - .002); d.multiplyScalar(1 / l); const end = p.clone().addScaledVector(d, D), c = (l1 * l1 - l2 * l2 + D * D) / (2 * D); n.set(...pole); n.addScaledVector(d, -n.dot(d)).normalize(); const mid = p.clone().addScaledVector(d, c).addScaledVector(n, Math.sqrt(Math.max(0, l1 * l1 - c * c))); put(a, p, mid); put(b, mid, end); return end; };
    G.body = A; G.at = (x, y, z = 0) => { G.updateWorldMatrix(true, true); return A.worldToLocal(V(x, y, z)).toArray(); };
    G.pose = (p = {}) => {
      const LR = ['L', 'R'], g = (k, i) => p[k + LR[i]] || 0, dir = a => [Math.sin(a), -Math.cos(a)], low = [0, 1].map(i => { const a = g('leg', i), q = a - g('knee', i); return -(dir(a)[1] * L1 + dir(q)[1] * L2); }), hx = p.hip ? p.hip[0] : 0, hy = p.hip ? p.hip[1] : Math.max(low[0], low[1]) + sole + (p.lift || 0), th = -(p.lean || 0), c = Math.cos(th), s = Math.sin(th);
      tor.position.set(hx, hy, 0); tor.rotation.set(0, 0, th); hd.rotation.set(0, p.turn || 0, -th * .7 + (p.head || 0));
      [0, 1].forEach(i => {
        const sd = i ? 1 : -1, hj = V(hx, hy, sd * HZ * w); let q, tip = (p.tip || [0, 0])[i];
        if (p.feet) q = two(leg[i].u, leg[i].f, hj, V(...p.feet[i]), L1, L2, (p.kneeTo || [])[i] || [1, 0, sd * .12]);
        else { const a = g('leg', i), e = a - g('knee', i), k = hj.clone().add(V(dir(a)[0] * L1, dir(a)[1] * L1, sd * .008)); q = k.clone().add(V(dir(e)[0] * L2, dir(e)[1] * L2, sd * .004)); put(leg[i].u, hj, k); put(leg[i].f, k, q); tip = tip || e * K.smooth((Math.max(...low) - low[i]) / .12); }
        leg[i].s.position.copy(q); leg[i].s.rotation.set(0, 0, tip);
        const sp = V(hx - s * SH, hy + c * SH, sd * SZ * w), t = p.hands && p.hands[i];
        if (t) two(arm[i].u, arm[i].f, sp, V(...t), A1, A2, (p.elbowTo || [])[i] || [-1, -.3, sd * .5]);
        else { const a = g('arm', i), e = a + g('elbow', i), k = sp.clone().add(V(dir(a)[0] * A1, dir(a)[1] * A1, sd * .035)), h = k.clone().add(V(dir(e)[0] * A2, dir(e)[1] * A2, sd * .008)); put(arm[i].u, sp, k); put(arm[i].f, k, h); }
      }); return G;
    };
    return G.pose();
  };
})();
/* ===== models/forces ===== */
/* Parts used by several tabs of this lab: coil spring, football, grain sack, straw bale, sign on a post, walking legs. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, S = LAB.sdf;
  /* Coil spring along y. put(top, bottom) */
  LAB.coil = (parent, r, n, w, mat = M.steel()) => { const P = []; for (let i = 0; i <= n * 14; i++) { const u = i / (n * 14), a = u * n * 2 * Math.PI; P.push(new T.Vector3(r * Math.cos(a), -u, r * Math.sin(a))); } const g = new T.Group(), geo = new T.BufferGeometry(), N = n * 18, R = 9, pos = new Float32Array((N + 1) * R * 3), nor = new Float32Array(pos.length), ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * R + j, b = i * R + (j + 1) % R; ix.push(a, a + R, b, b, a + R, b + R); } geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setIndex(ix); const m = K.mesh(geo, mat); m.frustumCulled = false; g.add(m); parent.add(g); let last = '';
    /* the wire keeps its thickness: every point is worked out again for the new length; the end turns are closed and flat */
    g.put = (a, b) => { const key = a.toFixed(5) + b.toFixed(5); if (key === last) return; last = key; const L = a - b, y = u => { const e = .09; return u < e ? 2 * w * u / e : u > 1 - e ? L - 2 * w * (1 - u) / e : 2 * w + (L - 4 * w) * (u - e) / (1 - 2 * e); }; for (let i = 0; i <= N; i++) { const u = i / N, t = u * n * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t); for (let j = 0; j < R; j++) { const q = j / R * 2 * Math.PI, o = Math.cos(q), h = Math.sin(q), k = (i * R + j) * 3; pos[k] = c * (r + w * o); pos[k + 1] = b + w + (L - 2 * w) / L * y(u) + w * h; pos[k + 2] = s * (r + w * o); nor[k] = c * o; nor[k + 1] = h; nor[k + 2] = s * o; } } geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; }; return g; };
  const dirs = (() => { const p = (1 + Math.sqrt(5)) / 2, L = []; for (const a of [-1, 1]) for (const b of [-p, p]) L.push([0, a, b], [a, b, 0], [b, 0, a]); return L.map(q => { const l = Math.hypot(...q); return q.map(v => v / l); }); })();
  LAB.football = (parent, r = .11) => { const tx = K.canvasTex(512, 256, (g, w, h) => { const im = g.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = i / w * 2 * Math.PI, t = j / h * Math.PI, x = -Math.cos(a) * Math.sin(t), y = Math.cos(t), z = Math.sin(a) * Math.sin(t); let m = 0, n = 0; for (const q of dirs) { const c = q[0] * x + q[1] * y + q[2] * z; if (c > m) { n = m; m = c; } else if (c > n) n = c; } const k = (j * w + i) * 4, v = m > .927 ? 26 : m - n < .014 ? 120 : 245; d[k] = v; d[k + 1] = v; d[k + 2] = v; d[k + 3] = 255; } g.putImageData(im, 0, 0); }); const m = K.mesh(new T.SphereGeometry(r, 48, 32), new T.MeshPhysicalMaterial({ map: tx, roughness: .4, clearcoat: .5 })); parent.add(m); return m; };
  /* Full grain sack lying flat, sewn at both ends: .7 m long */
  LAB.sack = () => K.once('fo-sack', () => S.mesh((x, y, z) => { const X = Math.abs(x), Z = Math.abs(z), q = Math.max(0, 1 - Math.pow(X / .37, 4)), h = .018 + .1 * Math.sqrt(q) * Math.max(0, 1 - Math.pow(Z / .23, 3)); let d = S.box(x, y, z, 0, .11, 0, .34, .018 + h * .8, .205, .017 + h * .5); d = S.smin(d, S.ell(X, y, Z, .335, .11, .17, .05, .024, .05), .03); return d + .0035 * Math.sin(x * 38 + 2 * Math.sin(z * 20)) * Math.sin(z * 30); }, [-.42, -.03, -.26], [.42, .25, .26], .017));
  LAB.jute = () => K.once('fo-jute', () => new T.MeshStandardMaterial({ roughness: .95, map: K.canvasTex(256, 256, (g, w) => { g.fillStyle = '#b8945a'; g.fillRect(0, 0, w, w); for (let i = 0; i < w; i += 4) { g.fillStyle = i % 8 ? 'rgba(80,55,22,.22)' : 'rgba(255,230,170,.2)'; g.fillRect(i, 0, 2, w); g.fillRect(0, i, w, 2); } }, { repeat: [5, 5] }) }));
  /* Straw bale 1 x .45 x .5 with two strings, standing on (x, y, z) */
  LAB.bale = (b, x, y, z, turn = 0) => { const m = K.once('fo-straw', () => new T.MeshStandardMaterial({ roughness: 1, map: K.canvasTex(512, 512, (g, w) => { const r = K.rng(6); g.fillStyle = '#c79a3c'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5200; i++) { g.strokeStyle = ['#e8c766', '#a87c28', '#f2d98a', '#8a621c'][i % 4]; g.lineWidth = 1 + r() * 2; const x = r() * w, y = r() * w, a = (r() - .5) * .9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34 * Math.cos(a), y + 34 * Math.sin(a)); g.stroke(); } }, { repeat: [1.4, 1.4] }) })); b.add(K.rbox(1, .45, .5, .05), m, [x, y + .225, z], [0, turn, 0]); for (const e of [-.25, .25]) b.add(K.rbox(.018, .458, .508, .05), M.satin(0xd8432a), [x + e * Math.cos(turn), y + .225, z - e * Math.sin(turn)], [0, turn, 0]); };
  /* Digital sign on a post. Returns the screen */
  LAB.signpost = (g, b, x, y, z, w, h, px = 768) => { const s = K.screen(w, h, px); s.position.set(x, y, z); g.add(s); b.add(K.rbox(w + .06, h + .06, .06, .025), M.black(), [x, y, z - .035]); for (const e of [-.3, .3]) b.add(K.cyl(.03, .03, y - h / 2, 18), M.steel(), [x + e * w, (y - h / 2) / 2, z - .035]).add(K.cyl(.11, .13, .03, 32), M.concrete(), [x + e * w, .015, z - .035]); return s; };
  /* Ankle places of a walker who has covered d metres; S = length of a step */
  LAB.gait = (d, i, S = .6, lift = .13) => { let u = d / (2 * S) + i * .5 + .25; u -= Math.floor(u); return u < .5 ? [S / 2 - 2 * S * u, .07] : [-S / 2 + S * K.smooth(2 * u - 1), .07 + lift * Math.sin(Math.PI * (2 * u - 1))]; };
  /* Speed graph with a large number */
  LAB.speedo = (mon, key, o) => mon.set(key, (g, w, h) => { const X = t => w * (.09 + .84 * t / o.T), Y = v => h * (.86 - .4 * v / o.max), t = (s, x, y, z, c, a = 'center') => { g.fillStyle = c; g.textAlign = a; g.font = `800 ${h * z}px system-ui,sans-serif`; g.fillText(s, x, y); }; g.fillStyle = '#061424'; g.fillRect(0, 0, w, h); t(o.title, w * .07, h * .17, .1, '#a9c8dc', 'left'); t(o.text, w * .94, h * .3, .23, o.col || '#6dffa8', 'right'); g.strokeStyle = '#4c6f8e'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0), h * .42); g.lineTo(X(0), Y(0)); g.lineTo(X(o.T), Y(0)); g.stroke(); t('time', w * .93, h * .96, .075, '#a9c8dc', 'right'); if (o.pts.length > 1) { g.strokeStyle = '#59c8ff'; g.lineWidth = h * .022; g.lineJoin = 'round'; g.beginPath(); o.pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g.stroke(); } });
})();
/* ===== tabs/1-start-and-stop ===== */
/* Tab 1: a child pushes a loaded cart along a road for 2 s, lets it roll, then pulls back until it stops. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, U = .5, ZERO = [0, 0, 0], HP = Math.PI / 2;
  /* metres, kilograms, newtons. Rolling friction is 0.03 of the weight. The bay is measured at the middle of the cart. */
  const LOAD = [{ n: 'Empty', m: 40, s: 0 }, { n: '2 sacks', m: 90, s: 2 }, { n: '4 sacks', m: 140, s: 4 }], G = 9.8, MU = .03, PUSH = 2, FREE = .8, END = 6.75, BAY = [3.5, 4.9], TG = 11;
  const plan = (m, f, b) => {
    const r = MU * m * G, a = Math.max(0, f - r) / m, v1 = a * PUSH, t2 = v1 ? Math.min(FREE, v1 * m / r) : FREE, v2 = Math.max(0, v1 - r / m * t2), t3 = v2 > 1e-6 ? v2 * m / (b + r) : 0, q = K.motion(0, 0, [[PUSH, a], [t2, v1 ? -r / m : 0], [t3 + 1e-6, v2 ? -(b + r) / m : 0]]);
    let hit = 0; if (q.end.x > END) { let lo = 0, hi = q.T; for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (q.at(c).x > END) hi = c; else lo = c; } hit = hi; }
    const stop = hit || (v1 ? q.T : 0); return { r, a, v1, t3, q, hit, stop, x: hit ? END : q.end.x, at: t => hit && t > hit ? { x: END + .13 * (1 - Math.exp(-(t - hit) * 9)), v: 0, i: 4 } : t > q.T ? { x: q.end.x, v: 0, i: 3 } : q.at(t) };
  };
  LAB.act({
    nav: 'Start and stop', title: 'Start a cart, then stop it', place: 'road', startLabel: 'Push', hold: 1.5, span: 5.6,
    explain: 'Meena pushes a cart of rice for 2 s and lets it roll. Then she pulls it back to stop it. Can it stop in the green loading bay?',
    params: [{ key: 'f', type: 'range', label: 'Push at the start', min: 20, max: 140, step: 5, dec: 0, unit: 'N', def: 100 }, { key: 'l', type: 'choice', label: 'Load on the cart', def: 1, physical: true, options: LOAD.map((q, v) => ({ v, label: q.n })) }, { key: 'b', type: 'range', label: 'Pull to stop it', min: 0, max: 120, step: 5, dec: 0, unit: 'N', def: 60 }].map(q => Object.assign(q, { physical: true })),
    reads: [{ k: 'f', label: 'Force of her hands', c: 'amber' }, { k: 'v', label: 'Speed', c: 'cyan' }, { k: 'm', label: 'Cart and load together' }, { k: 'w', label: 'The cart now', c: 'net' }], table: true, tableTitle: 'Your runs',
    steps: ['Push with 100 N, pull back with 60 N. When does the speed grow? When does it drop?', 'Change the push or the pull so that the cart stops in the green bay.', 'Put 4 sacks on. Is the same push still enough?', 'Predict: what will stop the cart if you pull with 0 N?'],
    remember: ['A push or a pull is a force. We measure it in newton (N).', 'A force along the motion makes a thing faster. A force against the motion makes it slower.', 'Without a force, a thing at rest stays at rest.', 'Stay safe: never play with carts on a road with traffic.'],
    auto: [{ set: { f: 25, l: 1, b: 60 }, say: 'A small push: the cart does not even start.' }, { set: { f: 100, l: 1, b: 45 }, say: 'A push starts it and makes it faster. A pull back stops it.' }, { set: { f: 100, l: 2, b: 45 }, say: 'Same push, more sacks: it does not get so fast.' }, { set: { f: 100, l: 0, b: 45 }, say: 'Empty cart, same push: too fast! The straw has to stop it.' }],
    note: 'Simplified: the push and the pull stay the same all the time, and the wheels roll with little friction (3% of the weight).',
    cam: { target: [1.55, .5, -.1], dir: [-.12, .24, 1], w: 5.1, h: 2.15, wNarrow: 4.7, min: .3, max: 1.4, floor: .1 },
    make(s, B) {
      const { g, b } = B; g.scale.setScalar(U);
      // loading bay, start line, straw wall
      const paint = (w, d, x, z, c, o = 1) => { const m = K.mesh(new T.PlaneGeometry(w, d).rotateX(-HP), new T.MeshStandardMaterial({ color: c, roughness: .9, transparent: o < 1, opacity: o, emissive: c, emissiveIntensity: .18 }), [x, -.006, z], null, false); g.add(m); return m; };
      const bay = paint(BAY[1] - BAY[0] + 1.24, 1.5, (BAY[0] + BAY[1]) / 2, 0, 0x2fae62, .75); paint(.07, 1.5, .66, 0, 0xf4f4ee); for (const x of [BAY[0] - .62, BAY[1] + .62]) paint(.07, 1.5, x, 0, 0xf4f4ee);
      for (const [z, y, t] of [[-.52, 0], [0, 0], [.52, 0], [-.26, .45], [.26, .45]]) LAB.bale(b, END + .62 + .25, y, z, HP);
      const sign = LAB.signpost(g, b, 2.3, 1.95, -2.35, 2.5, 1.35, 900);
      // cart: wooden deck, steel frame, four wheels, push bar
      const cart = new T.Group(), c = new K.Batch(); g.add(cart); for (let i = 0; i < 5; i++) c.add(K.rbox(1.24, .04, .142, .01, 1), M.wood(), [0, .33, (i - 2) * .15]); for (const z of [-.33, .33]) c.add(K.rbox(1.26, .06, .04, .012, 1), M.paint(0x1f5fb0), [0, .285, z]); for (const x of [-.5, 0, .5]) c.add(K.rbox(.05, .05, .66, .01, 1), M.paint(0x1f5fb0), [x, .28, 0]);
      c.add(K.tube([[-.6, .3, -.3], [-.64, .7, -.3], [-.72, .95, -.29], [-.73, .97, -.2], [-.73, .97, .2], [-.72, .95, .29], [-.64, .7, .3], [-.6, .3, .3]], .02, 90, 12, false, .3), M.paint(0x1f5fb0)).add(K.zcyl(.027, .027, .34, 20), M.rubber(), [-.73, .97, 0]); for (const x of [-.44, .44]) c.add(K.zcyl(.014, .014, .72, 14), M.steel(), [x, .13, 0]).add(K.rbox(.05, .14, .5, .01, 1), M.frame(), [x, .2, 0]); c.build(cart);
      const wheels = [-.44, .44].flatMap(x => [-.33, .33].map(z => { const w = new T.Group(), q = new K.Batch(); q.add(new T.TorusGeometry(.108, .026, 14, 40), M.rubber()).add(K.zcyl(.092, .092, .024, 32), M.metal(0xc8ced4, .35)).add(K.zcyl(.03, .03, .05, 20), M.paint(0xdc143c)); for (let i = 0; i < 5; i++) q.add(K.zcyl(.013, .013, .03, 12), M.black(), [.06 * Math.cos(i * 1.257), .06 * Math.sin(i * 1.257), 0]); q.build(w); w.position.set(x, .13, z); cart.add(w); return w; }));
      const sacks = [[-.2, .35, 0, HP], [.23, .35, 0, -HP], [-.17, .535, .01, HP + .08], [.22, .535, -.01, -HP - .06]].map(([x, y, z, a]) => { const m = K.mesh(LAB.sack(), LAB.jute(), [x, y, z], [0, a, 0]); m.scale.set(.98, .92, .98); cart.add(m); return m; });
      const kid = LAB.person(g, { shirt: 0xe0483e, trousers: 0x2a3a5c, girl: true, height: 1.55, skin: 0xa86c44 }), aF = K.vec(K.FORCE, .036), aV = K.vec(K.SPEED, .03); g.add(aF, aV);
      const lean = { a: 0, b: 0 }, m = () => LOAD[s.P.l].m; let p = null;
      return {
        fresh() { p = plan(m(), s.P.f, s.P.b); s.tmax = Math.max(PUSH + .9, p.stop + .9); },
        after() { if (s.done && LAB.app.mode === 'manual') s.note([LOAD[s.P.l].n, s.P.f + ' N', F(p.v1, 1) + ' m/s', p.hit ? 'straw' : p.v1 ? s.P.b + ' N, ' + F(p.t3, 1) + ' s' : 'no start']); },
        now() { const t = s.t, o = p.at(t), run = t > 0; return { o, push: run && t < PUSH && !(p.hit && t > p.hit), pull: run && o.i === 2 && p.v1 > 0 && o.v > 0 && s.P.b > 0, v: o.v }; },
        bay: () => p.v1 && !p.hit && p.x >= BAY[0] && p.x <= BAY[1],
        sync() {
          const { o, push, pull, v } = s.now(), x = o.x, t = s.t; cart.position.x = x; wheels.forEach(w => { w.rotation.z = -x / .134; }); sacks.forEach((q, i) => { q.visible = i < LOAD[s.P.l].s; });
          // she leans into the push and leans back when she pulls
          const A = push ? K.smooth(t / .25) * (.4 + .3 * s.P.f / 140) * K.smooth((PUSH - t) / .2 + .3) : 0, t3 = p.stop - p.t3, C = p.v1 && !p.hit && t > t3 - .15 && s.P.b ? K.smooth((t - t3 + .15) / .3) * (.2 + .28 * s.P.b / 120) * (1 - K.smooth((t - p.stop) / .4)) : 0, k = kid.scale.x * 1.55 / 1.5, st = 1 - K.smooth((v > .02 ? 1 : 0)), S = .62;
          kid.position.x = x - .73; const foot = i => { const q = LAB.gait(x / k, i, S), hx = -.36 - .2 * A + .26 * C - .02; return [hx + q[0], q[1] === undefined ? .07 : v > .02 ? q[1] : .07, i ? .075 : -.075]; };
          const hx = -.33 + .02 * A - .1 * C, hy = .74 - .07 * A - .07 * C; kid.pose({ hip: [hx, hy], lean: .1 + .62 * A - .75 * C, feet: [foot(0), foot(1)], hands: [[-.01, .945 / k, -.12], [-.01, .945 / k, .12]], tip: [0, 0], head: -.05 });
          const y = 1.16; aF.put(push ? [x - .42, y, .1] : [x + .5, y, .1], push ? [1, 0, 0] : [-1, 0, 0], push ? .25 + .95 * s.P.f / 140 : pull ? .25 + .95 * s.P.b / 120 : 0); aV.put([x + .74, .42, .1], [1, 0, 0], v > .03 ? .18 + v * .3 : 0);
          bay.material.emissiveIntensity = s.done && s.bay() ? .7 : .18;
          const pts = []; for (let i = 0; i <= 60; i++) { const q = i / 60 * Math.min(t, TG); pts.push([q, p.at(q).v]); } LAB.speedo(sign, [s.P.f, s.P.b, s.P.l, t.toFixed(1), F(v, 1)].join(), { title: 'SPEED', text: F(v, 1) + ' m/s', T: Math.max(6, Math.ceil(s.tmax)), max: p.v1 < 1.9 ? 2 : 6, pts, col: v > .03 ? '#6dffa8' : '#ffc861' });
        },
        clock: () => s.t ? 't = ' + F(s.t, 1) + ' s' : 'ready',
        read() {
          const { push, pull, v } = s.now(), t = s.t, end = s.done;
          const V = !t ? ['equation', 'The cart is at rest', 'Nothing pushes it along the road, so it stays where it is. Set the push, then start.'] : !p.v1 ? ['equation', 'The push is too small', `Friction in the wheels holds it with up to ${F(p.r, 0)} N. Meena needs a bigger push than that.`] : push ? ['equation', 'The push makes it faster', 'The force and the motion point the same way, so the speed grows.'] : p.hit && t > p.hit ? ['equation', 'The straw stopped it', 'The straw pushed back on the cart. This is a force too. Try a smaller push or a stronger pull.'] : pull ? ['equation', 'The pull makes it slower', 'The force points against the motion, so the speed drops.'] : v > .001 ? ['equation', s.now().o.i === 2 ? 'Only friction slows it' : 'Nobody pushes it now', 'It rolls on. Friction, a small rubbing force, slows it a little.'] : s.bay() ? ['equation rest', 'Parked in the loading bay!', `The push started the cart. ${s.P.b ? 'The pull against the motion' : 'Friction'} stopped it at the right place.`] : ['equation', p.x < BAY[0] ? 'It stopped before the bay' : 'It rolled past the bay', p.x < BAY[0] ? 'Push harder, or pull back more gently.' : 'Push less, or pull back harder.'];
          return { r: { f: push ? s.P.f + ' N →' : pull ? '← ' + s.P.b + ' N' : '0 N', v: F(v, 1) + ' m/s', m: m() + ' kg', w: !t || end ? 'at rest' : push ? p.v1 ? 'gets faster' : 'stays at rest' : v < .001 ? 'at rest' : pull ? 'gets slower' : 'slows a little' }, verdict: V, table: { head: ['Load', 'Push', 'Fastest', 'Stopped by'], rows: s.rows.length ? s.rows : [['Push the cart', '–', '–', '–']] } };
        },
        labels: [{ cls: 'amber', text: () => { const q = s.now(); return q.push ? 'Push ' + s.P.f + ' N' : q.pull ? 'Pull ' + s.P.b + ' N' : ''; }, at: v => { const q = s.now(); v.set((q.o.x + .12) * U, 1.22 * U, .05); }, pr: 7, lift: 14 }, { cls: 'cyan', text: () => s.now().v > .03 ? F(s.now().v, 1) + ' m/s' : '', at: v => v.set((s.now().o.x + 1.0) * U, .46 * U, .05), pr: 6, lift: 12 }, { text: 'Loading bay', at: v => v.set((BAY[0] + BAY[1]) / 2 * U, 0, .75 * U), pr: 4, lift: -34 }, { text: () => s.t ? '' : 'Straw bales', at: v => v.set((END + .87) * U, .9 * U, 0), pr: 3, lift: 16 }]
      };
    }
  });
})();
/* ===== tabs/2-change-direction ===== */
/* Tab 2: a football rolls straight along the ground. A kick from the side gives it a new direction, towards the goal. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, U = .5, HP = Math.PI / 2, ZERO = [0, 0, 0];
  /* ball 0.43 kg, kick lasts 0.05 s, the goal line is 6 m away, the goal is 3 m wide */
  const MB = .43, TK = .05, GL = 6, HW = 1.5, R = .16, X0 = -3.3, XE = 5.4, BALL = [{ n: 'Slow', v: 2 }, { n: 'Medium', v: 4 }, { n: 'Fast', v: 6 }], SPOT = [{ n: 'Left', x: 1.4 }, { n: 'Middle', x: 2.6 }, { n: 'Right', x: 3.8 }];
  const plan = (v, f, gx) => { const w = f * TK / MB, ta = -X0 / v, x = w ? GL * v / w : 1e9, off = x - gx, tb = Math.min(w ? GL / w : 1e9, XE / v), side = w ? GL / w > XE / v : true, res = !w ? 'straight' : side ? 'wide' : Math.abs(off) < HW - R ? 'goal' : Math.abs(off) < HW + R ? 'post' : 'miss'; return { v, w, ta, tb, x, off, res, ang: Math.atan2(w, v) * 180 / Math.PI, T: ta + tb }; };
  LAB.act({
    nav: 'Change direction', title: 'Turn a rolling ball', place: 'track', startLabel: 'Roll the ball', hold: 1.5, span: 6,
    explain: 'The ball rolls straight past Arjun. He kicks it from the side, towards the goal. How hard must he kick, and what if the ball is faster?',
    params: [{ key: 'v', type: 'choice', label: 'Ball rolls', def: 1, physical: true, options: BALL.map((q, v) => ({ v, label: q.n + ' ' + q.v + ' m/s' })) }, { key: 'f', type: 'range', label: 'Kick from the side', min: 0, max: 150, step: 5, dec: 0, unit: 'N', def: 0, physical: true }, { key: 'g', type: 'choice', label: 'Place of the goal', def: 1, physical: true, options: SPOT.map((q, v) => ({ v, label: q.n })) }],
    reads: [{ k: 'f', label: 'Kick, for 0.05 s', c: 'amber' }, { k: 'a', label: 'The ball turned by', c: 'net' }, { k: 'v', label: 'Speed of the ball', c: 'cyan' }, { k: 'r', label: 'Result' }], table: true, tableTitle: 'Your kicks',
    steps: ['Let the ball roll with a kick of 0 N. Which way does it go?', 'Kick from the side. Find a force that gives a goal.', 'Keep the same kick and use a faster ball. Does it turn more or less?', 'Predict the kick you need when the ball is twice as fast.'],
    remember: ['Without a sideways force, a rolling ball keeps its direction.', 'A push from the side changes the direction of the motion.', 'The ball goes in between: partly along its old way, partly along the kick.', 'A fast ball turns less than a slow ball for the same kick.'],
    auto: [{ set: { v: 1, f: 0, g: 1 }, say: 'No kick: the ball rolls straight on.' }, { set: { v: 0, f: 35, g: 1 }, say: 'A kick from the side: the ball takes a new direction. Goal!' }, { set: { v: 2, f: 35, g: 1 }, say: 'Same kick, faster ball: it turns much less.' }, { set: { v: 2, f: 100, g: 1 }, say: 'The fast ball needs a much stronger kick.' }],
    note: 'Simplified: the ball stays on the ground and keeps its speed; on grass a real ball slows down. It is drawn 1.5 times too large.',
    cam: { target: [.5, .3, -1.05], dir: [.05, .37, 1], w: 5.2, h: 2.4, wNarrow: 4.9, min: .3, max: 1.4, floor: .05 },
    make(s, B) {
      const { g, b } = B; g.scale.setScalar(U);
      const turf = K.canvasTex(1024, 512, (c, w, h) => { const n = 16; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#3f8f35' : '#4ba03f'; c.fillRect(i * w / n, 0, w / n + 1, h); } K.noise(c, w, h, 24000, 4, .09); }), field = K.mesh(new T.PlaneGeometry(44, 14).rotateX(-HP), new T.MeshStandardMaterial({ map: turf, roughness: 1 }), [0, .001, -2.6], null, false); g.add(field);
      const wh = M.satin(0xf6f8f8), line = (w, d, x, z) => b.add(new T.PlaneGeometry(w, d).rotateX(-HP), wh, [x, .006, z], ZERO, [1, 1, 1], true); line(30, .1, 0, -GL); line(.1, 12, -8, 0); 
      // advertising boards stop the ball at the right side
      const ad = (t, c1, c2) => new T.MeshStandardMaterial({ roughness: .5, map: K.canvasTex(1024, 256, (c, w, h) => { c.fillStyle = c1; c.fillRect(0, 0, w, h); c.fillStyle = c2; c.font = `800 ${h * .52}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, h * .54); }) }); [['PLAY FAIR', '#123a6e', '#ffd35a'], ['SCHOOL CUP', '#b3122f', '#ffffff'], ['DRINK WATER', '#0f6b52', '#ffffff']].forEach(([t, c1, c2], i) => { const z = -4.6 + i * 2.7; b.add(K.rbox(.08, .7, 2.6, .02), M.shell(0xdfe5ea), [XE + .2, .36, z]).add(new T.PlaneGeometry(2.5, .62), ad(t, c1, c2), [XE + .155, .37, z], [0, -HP, 0], [1, 1, 1], true); });
      // goal with a net
      const goal = new T.Group(), q = new K.Batch(), H = 1.6, D = .9; g.add(goal); for (const e of [-HW, HW]) q.add(K.cyl(.045, .045, H, 20), wh, [e, H / 2, 0]).add(K.rbox(.035, .035, D, .01, 1), wh, [e, .02, -D / 2]); q.add(K.cyl(.045, .045, 2 * HW + .09, 20), wh, [0, H, 0], [0, 0, HP]).add(K.cyl(.02, .02, 2 * HW, 12), wh, [0, .02, -D], [0, 0, HP]); q.build(goal);
      const net = (w, h, pos, rot) => { const nx = Math.round(w / .12), ny = Math.round(h / .12), P = []; for (let i = 0; i <= nx; i++) P.push(-w / 2 + i * w / nx, -h / 2, 0, -w / 2 + i * w / nx, h / 2, 0); for (let i = 0; i <= ny; i++) P.push(-w / 2, -h / 2 + i * h / ny, 0, w / 2, -h / 2 + i * h / ny, 0); const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const m = new T.LineSegments(e, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 })); m.position.set(...pos); m.rotation.set(...rot); goal.add(m); return m; }; const sl = Math.hypot(H, D), back = net(2 * HW, sl, [0, H / 2, -D / 2], [Math.atan2(D, H), 0, 0]);
      const board = LAB.signpost(g, b, -3.1, 1.2, -6.4, 2.6, 1.4, 700);
      const ball = LAB.football(g, R), kid = LAB.person(g, { shirt: 0xffc53a, trousers: 0x1d4fa0, shorts: true, height: 1.55, skin: 0x9a6540, shoe: 0x20242c }); kid.rotation.y = HP; kid.position.set(-.1, 0, .5);
      const old = LAB.dashed(g, 0xffffff, 170, .04, .18), way = LAB.dashed(g, 0xffc020, 170, .055, .13), aF = K.vec(K.FORCE, .062), aV = K.vec(K.SPEED, .05); g.add(aF, aV); const rot = new T.Quaternion(), ax = new T.Vector3(), seen = { x: SPOT[1].x }; let p = null;
      return {
        fresh() { p = plan(BALL[s.P.v].v, s.P.f, SPOT[s.P.g].x); s.tmax = p.T + 1.1; }, snap() { seen.x = SPOT[s.P.g].x; },
        ease(dt) { const x = SPOT[s.P.g].x, d = x - seen.x; if (Math.abs(d) < .004) { if (!d) return false; seen.x = x; return true; } seen.x += d * Math.min(1, dt * 7); return true; },
        where() { const t = s.t, k = Math.max(0, Math.min(p.tb, t - p.ta)), over = Math.max(0, t - p.T), hit = p.res; let x = t < p.ta ? X0 + p.v * t : p.v * k, z = t < p.ta ? 0 : -p.w * k; if (over) { const e = 1 - Math.exp(-over * 5); if (hit === 'goal' || hit === 'miss') { z -= e * (hit === 'goal' ? .62 : 1.1); x += e * (hit === 'goal' ? .62 : 1.1) * Math.min(1.4, p.v / p.w) * (hit === 'goal' ? .6 : 1); } else if (hit === 'post') { z += e * .8; x += Math.sign(p.off) * e * .6; } else x -= e * .35; } return { x, z, kicked: t >= p.ta && p.w > 0, moving: t > 0 && !over }; },
        after() { if (s.done && LAB.app.mode === 'manual') s.note([BALL[s.P.v].v + ' m/s', s.P.f + ' N', F(p.ang, 0) + '°', { goal: 'goal', post: 'hit the post', miss: 'missed', wide: 'missed', straight: 'straight on' }[p.res]]); },
        sync() {
          const o = s.where(), t = s.t, dt = t - p.ta; goal.position.set(seen.x, 0, -GL); ball.position.set(o.x, R, o.z);
          const d1 = Math.min(o.x, 0) - X0, d2 = Math.hypot(Math.max(0, o.x), o.z); rot.setFromAxisAngle(ax.set(0, 0, -1), d1 / R); ball.quaternion.copy(rot); if (d2) { const h = Math.hypot(o.x, o.z) || 1; rot.setFromAxisAngle(ax.set(o.z / h, 0, -o.x / h), d2 / R); ball.quaternion.premultiply(rot); }
          back.scale.z = 1; back.position.z = -.45 - (p.res === 'goal' && t > p.T ? .1 * Math.sin(Math.min(1, (t - p.T) * 3) * Math.PI) : 0);
          // the kicking leg: back, through the ball, forward
          const u = p.w && t ? dt : -9, a = u < -.55 ? 0 : u < -.18 ? -.85 * K.smooth((u + .55) / .37) : u < 0 ? K.lerp(-.85, .42, Math.pow((u + .18) / .18, 1.4)) : u < .22 ? K.lerp(.42, 1.0, K.smooth(u / .22)) : K.lerp(1.0, 0, K.smooth((u - .22) / .6)); kid.pose({ legR: a, kneeR: a < 0 ? -a * 1.1 : 0, legL: -.06, kneeL: .12, lean: .06 + .18 * Math.max(0, a), armL: .25 + a * .9, armR: .1 - a * .8, elbowL: .5, elbowR: .4 });
          old.lines([[[X0, .02, 0], [XE, .02, 0]]]); way.lines(t && o.kicked ? [[[0, .025, 0], [o.x, .025, o.z]]] : []);
          aF.put([.36, .16, .42], [0, 0, -1], u > -.12 && u < .55 ? .35 + s.P.f / 150 * 1.5 : 0); const sp = o.kicked ? Math.hypot(p.v, p.w) : p.v; aV.put([o.x, .5, o.z], o.kicked ? [p.v, 0, -p.w] : [1, 0, 0], o.moving && !(aF.visible && u < .3) ? .5 + sp * .13 : 0);
          const end = t > p.T, txt = !t ? 'READY' : end ? { goal: 'GOAL!', post: 'POST!', miss: 'MISSED', wide: 'MISSED', straight: 'STRAIGHT ON' }[p.res] : 'ROLLING';
          board.set([txt, s.P.f, s.P.v, o.kicked].join(), (c, w, h) => { const t2 = (x, X, Y, z, col, al = 'center') => { c.fillStyle = col; c.textAlign = al; c.font = `800 ${h * z}px system-ui,sans-serif`; c.fillText(x, X, Y); }; t2(txt, w / 2, h * .26, .2, txt === 'GOAL!' ? '#6dffa8' : '#ffc861'); const X = w * .3, Y = h * .84, L = w * .42; c.lineWidth = h * .025; c.setLineDash([h * .05, h * .04]); c.strokeStyle = '#dfeaf2'; c.beginPath(); c.moveTo(w * .06, Y); c.lineTo(w * .94, Y); c.stroke(); c.setLineDash([]); if (o.kicked) { const a = p.ang * Math.PI / 180, r = Math.min(L, h * .5 / Math.max(.01, Math.sin(a))); c.strokeStyle = '#ffd35a'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + r * Math.cos(a), Y - r * Math.sin(a)); c.stroke(); c.strokeStyle = '#6dffa8'; c.beginPath(); c.arc(X, Y, h * .16, -a, 0); c.stroke(); t2(F(p.ang, 0) + '°', w * .8, h * .62, .2, '#6dffa8'); } });
        },
        clock: () => s.t ? 't = ' + F(Math.min(s.t, p.T), 1) + ' s' : 'ready',
        read() {
          const o = s.where(), t = s.t, end = t > p.T, k = o.kicked, need = p.off > 0; const sp = !t ? p.v : k ? Math.hypot(p.v, p.w) : p.v;
          const V = !t ? ['equation', 'The ball waits', 'The white dots show its way if nobody kicks it. The goal is beside this way.'] : !end ? k ? ['equation', 'The kick changed its direction', 'The ball leaves the white line. It now moves along its old way and along the kick.'] : t < p.ta ? ['equation', 'It rolls straight', 'No sideways force acts on the ball yet.'] : ['equation', 'It rolls straight on', 'Nobody kicked it, so its direction stays the same.'] : p.res === 'straight' ? ['equation', 'No kick, no turn', 'Without a sideways force the direction does not change. The board stopped the ball.'] : p.res === 'goal' ? ['equation rest', 'Goal!', `A kick of ${s.P.f} N turned the ball by ${F(p.ang, 0)}°. A push from the side changes the direction.`] : ['equation', p.res === 'post' ? 'It hit the post' : need ? 'It did not turn enough' : 'It turned too much', p.res === 'post' ? 'So close! Change the kick a little.' : need ? 'The ball passed on the right side of the goal. Kick harder.' : 'The ball passed on the left side of the goal. Kick more gently.'];
          return { r: { f: s.P.f + ' N', a: k || end ? F(p.ang, 0) + '°' : t ? '0°' : '–', v: end ? 'stopped' : t ? F(sp, 1) + ' m/s' : 'at rest', r: end ? { goal: 'goal', post: 'post', miss: 'missed', wide: 'missed', straight: 'straight on' }[p.res] : '–' }, verdict: V, table: LAB.rec(s, ['Ball', 'Kick', 'Turned', 'Result'], 'Roll the ball') };
        },
        labels: [{ text: 'Goal', at: v => v.set(seen.x * U, 1.65 * U, -GL * U), pr: 5, lift: 12 }, { cls: 'amber', text: () => aF.visible ? 'Kick ' + s.P.f + ' N' : '', at: v => v.set(.18, .1, -.1), pr: 7, lift: 30 }, { text: () => s.t ? '' : 'Way without a kick', at: v => v.set(2.3, .01, 0), pr: 4, lift: -36 }, { cls: 'cyan', text: () => s.where().kicked && s.where().moving && !aF.visible ? 'New direction' : '', at: v => { const o = s.where(); v.set(o.x * U + .1, .25, o.z * U); }, pr: 6, lift: 22 }]
      };
    }
  });
})();
/* ===== tabs/3-change-shape ===== */
/* Tab 3: three equal pistons press a clay ball, a sponge and a steel spring, hold them, and let go. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, HP = Math.PI / 2, ZERO = [0, 0, 0], one = [1, 1, 1];
  /* heights in cm; one centimetre is drawn as .027. The spring gets 0.2 cm shorter for each newton. */
  const C = .027, Y0 = .06, XS = [-.5, 0, .5], N = ['Clay ball', 'Sponge', 'Spring'], FREE = [6, 6, 8], UP = 10, SQ = [f => .172 * Math.pow(f, .96), f => 4.5 * (1 - Math.exp(-f / 16)), f => .2 * f], T1 = 1.1, T2 = 2.3, T3 = 3.4;
  LAB.act({
    nav: 'Change shape', title: 'Press, then let go', place: 'lab', startLabel: 'Press', hold: 1.6,
    explain: 'Three pistons press a clay ball, a sponge and a steel spring with the same force. Then they go up. Which thing keeps its new shape?',
    params: [{ key: 'f', type: 'range', label: 'Force on each one', min: 2, max: 20, step: 1, dec: 0, unit: 'N', def: 10, physical: true }, { key: 'g', type: 'choice', label: 'I think this one stays flat', def: -1, physical: true, options: N.map((label, v) => ({ v, label })) }],
    reads: [{ k: 'f', label: 'Force on each one', c: 'amber' }, { k: 'a', label: 'Height of the clay' }, { k: 'b', label: 'Height of the sponge' }, { k: 'c', label: 'Height of the spring', c: 'cyan' }], table: true, tableTitle: 'Heights: pressed, then free',
    steps: ['Choose which one will stay flat. Then press with 10 N.', 'Look at the heights: pressed, and after letting go.', 'Press with 20 N. How much shorter is the spring now?', 'Predict the height of the spring for a force of 5 N.'],
    remember: ['A force can change the shape of a thing.', 'Sponge and spring get their old shape back. We call such things elastic.', 'Clay keeps the new shape. This is how a potter makes a diya.', 'Twice the force makes the spring twice as much shorter.'],
    auto: [{ set: { f: 10 }, say: 'The same 10 N on all three: each one changes its shape.' }, { set: { f: 20 }, say: 'Twice the force. The spring gets twice as much shorter.' }, { set: { f: 4 }, say: 'Even a small force leaves a flat mark on the clay.' }],
    note: 'Drawn 2.7 times larger than real. Heights are typical values for soft clay, a kitchen sponge and a steel spring.',
    cam: { target: [0, .285, 0], dir: [.1, .2, 1], w: 1.86, h: .94, wNarrow: 1.7 },
    make(s, B) {
      const { g, b, root } = B, BEAM = .56;
      // frame of the press
      b.add(K.rbox(1.6, .04, .34, .014), M.shell(0x3a5878), [0, .02, 0]).add(K.rbox(1.54, .02, .28, .006), M.steel(), [0, .05, 0]); for (const x of [-.76, .76]) b.add(K.cyl(.02, .02, .62, 28), M.chrome(), [x, .35, -.09]).add(K.cyl(.032, .036, .04, 28), M.black(), [x, .07, -.09]).add(K.cyl(.028, .028, .03, 28), M.black(), [x, .66, -.09]);
      b.add(K.rbox(1.62, .075, .17, .02), M.paint(0x1f5fb0), [0, BEAM + .05, -.05]).add(K.box(1.5, .008, .004), M.cyan(1.6), [0, BEAM + .022, .037], ZERO, one, true);
      const lamps = XS.map(x => { b.add(K.cyl(.048, .052, .2, 36), M.shell(0xdfe7ee), [x, BEAM + .09, .02]).add(new T.TorusGeometry(.0515, .004, 8, 48), M.brass(), [x, BEAM + .17, .02], [HP, 0, 0]).add(K.cyl(.03, .036, .03, 28), M.brass(), [x, BEAM - .02, .02]); return LAB.lcd(root, [x, BEAM + .1, .088], .19, .095); });
      // height scales behind the samples and displays in front of them
      XS.forEach(x => { const tx = K.canvasTex(300, 440, (c, w, h) => { c.fillStyle = '#eef3f7'; c.fillRect(0, 0, w, h); c.fillStyle = '#17324d'; for (let i = 0; i <= 10; i++) { const y = h * (1 - i / 11) - 3; c.fillRect(0, y, w * (i % 2 ? .1 : .18), 4); c.fillRect(w * (i % 2 ? .9 : .82), y, w * .18, 4); if (i % 2 === 0) { c.font = `700 ${h * .06}px system-ui,sans-serif`; c.textAlign = 'left'; c.fillText(i, w * .2, y + h * .02); } } c.textAlign = 'right'; c.fillText('cm', w * .79, h * .09); }), p = K.mesh(new T.PlaneGeometry(.3, 11 * C), new T.MeshStandardMaterial({ map: tx, roughness: .7 }), [x, Y0 + 5.5 * C, -.11], null, false); g.add(p); b.add(K.rbox(.312, 11 * C + .014, .01, .004), M.black(), [x, Y0 + 5.5 * C, -.117]); });
      const out = XS.map(x => LAB.lcd(root, [x, .05, .225], .21, .074)); b.add(K.rbox(1.6, .03, .07, .008), M.black(), [0, .015, .2]);
      // samples
      const clay = LAB.softBall(3 * C, new T.MeshStandardMaterial({ color: 0xa8532f, roughness: .85 })); g.add(clay);
      const pore = K.canvasTex(256, 256, (c, w, h) => { const r = K.rng(4); c.fillStyle = '#f0c63c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { c.fillStyle = i % 3 ? 'rgba(150,100,10,.55)' : 'rgba(110,68,4,.8)'; c.beginPath(); c.ellipse(r() * w, r() * h, 1.5 + r() * 5, 1 + r() * 4, r() * 3, 0, 7); c.fill(); } }, { repeat: [5, 5] }), sponge = K.mesh(K.rbox(.23, 6 * C, .15, .022, 4), new T.MeshStandardMaterial({ map: pore, bumpMap: pore, bumpScale: .004, roughness: 1 })); g.add(sponge);
      const coil = LAB.coil(g, .056, 7, .0062, M.metal(0xb8c4d0, .2)); coil.position.set(XS[2], 0, .02);
      const press = XS.map(x => { const q = new T.Group(), c = new K.Batch(); c.add(K.cyl(.115, .115, .014, 56), M.steel(), [0, .007, 0]).add(new T.TorusGeometry(.113, .004, 8, 60), M.paint(0xdc143c), [0, .007, 0], [HP, 0, 0]).add(K.cyl(.022, .03, .02, 28), M.brass(), [0, .022, 0]).add(K.cyl(.0125, .0125, .5, 24), M.chrome(), [0, .27, 0]); c.build(q); q.position.set(x, 0, .02); g.add(q); return q; });
      const ar = XS.map(() => { const a = K.vec(K.FORCE, .0085); root.add(a); return a; }), st = { p: [UP, UP, UP], h: FREE.slice(), on: [0, 0, 0] };
      const calc = t => { const f = s.P.f; for (let i = 0; i < 3; i++) { const go = FREE[i] - SQ[i](f), p = t < T1 ? K.lerp(UP, go, K.smooth(t / T1)) : t < T2 ? go : K.lerp(go, UP, K.smooth((t - T2) / (T3 - T2))); let h = Math.min(FREE[i], p); if (t > T2) h = i === 0 ? go : i === 1 ? Math.min(p, t >= s.tmax ? 6 : go + (6 - go) * (1 - Math.exp(-(t - T2) * 2.4))) : Math.min(8, p); st.p[i] = p; st.h[i] = h; st.on[i] = t > 0 && p <= h + 1e-6 && p < FREE[i] ? K.clamp((FREE[i] - h) / (FREE[i] - go), 0, 1) : 0; if (t > T2 && i === 0) st.on[0] = 0; } return st; };
      const go = i => FREE[i] - SQ[i](s.P.f), cm = v => F(v, 1);
      return {
        tmax: 4.7,
        after() { if (s.done && LAB.app.mode === 'manual') s.note([s.P.f + ' N', ...[0, 1, 2].map(i => cm(go(i)) + ', ' + cm(i ? FREE[i] : go(0)))]); },
        sync() {
          const q = calc(s.t), f = s.P.f; press.forEach((p, i) => { p.position.y = Y0 + st.p[i] * C; K.say(lamps[i], 'FORCE', Math.round(f * q.on[i]) + ' N', q.on[i] ? '#ff8aa0' : '#7fe3ff'); out[i].put(cm(q.h[i]) + ' cm', i === 0 && s.t > T2 ? '#ffc861' : '#6dffa8'); const L = q.on[i] ? .05 + .008 * f * q.on[i] : 0; ar[i].put([XS[i] + .072, Y0 + st.p[i] * C + .03 + L, .06], [0, -1, 0], L); });
          const h = q.h[0], w = 1 - h / 6; clay.shape(h * C / 2, h * C / 2, 2 + 5 * w, 2 + 5 * w); clay.position.set(XS[0], Y0 + h * C / 2, .02); const y = q.h[1] / 6; sponge.scale.set(1 + .1 * (1 - y), y, 1 + .1 * (1 - y)); sponge.position.set(XS[1], Y0 + q.h[1] * C / 2, .02); coil.put(Y0 + q.h[2] * C, Y0);
        },
        clock: () => !s.t ? 'ready' : s.t < T1 ? 'pressing' : s.t < T2 ? 'holding' : s.done ? 'free again' : 'letting go',
        read() {
          const t = s.t, q = calc(t), f = s.P.f, G = s.P.g, man = LAB.app.mode === 'manual' && G >= 0;
          const V = !t ? ['equation', 'Three things, one force', 'All three pistons will press equally hard. Say which one stays flat, then press.'] : t < T1 ? ['equation', 'Pressing', 'The force pushes each thing together. Watch the numbers below.'] : t < T2 ? ['equation', `${f} N squeezes all three`, `Clay ${cm(SQ[0](f))} cm shorter, sponge ${cm(SQ[1](f))} cm shorter, spring ${cm(SQ[2](f))} cm shorter.`] : !s.done ? ['equation', 'The pistons go up', 'The force is gone. Which one gets its old shape back?'] : [man && G ? 'equation' : 'equation rest', man ? G ? 'Look again: the clay stays flat' : 'You were right: the clay' : 'Only the clay stays flat', 'The sponge and the spring get their old shape back: they are elastic. The clay keeps its new shape.'];
          return { r: { f: Math.round(f * Math.max(...q.on)) + ' N', a: cm(q.h[0]) + ' cm', b: cm(q.h[1]) + ' cm', c: cm(q.h[2]) + ' cm' }, verdict: V, table: { head: ['Force', 'Clay', 'Sponge', 'Spring'], rows: s.rows.length ? s.rows : [['Press', '–', '–', '–']] } };
        },
        labels: N.map((n, i) => ({ cls: i ? '' : 'amber', text: () => s.t >= T1 && s.t < T2 ? '−' + cm(SQ[i](s.P.f)) + ' cm' : s.done ? i ? 'Old shape again' : 'Stays flat' : n, at: v => v.set(XS[i], BEAM - .1, .02), pr: 5 - i, lift: -10 }))
      };
    }
  });
})();
/* ===== tabs/4-tug-of-war ===== */
/* Tab 4: two teams pull on one rope. Equal pulls balance; the difference moves the rope. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, U = .5, HP = Math.PI / 2;
  /* every child has 40 kg; every blue child pulls with 200 N; the rope has to move 1 m */
  const MC = 40, BLUE = 200, WIN = 1, T0 = .7, HY = .93, GAP = .95, X1 = .95;
  LAB.act({
    nav: 'Tug of war', title: 'Two teams, one rope', place: 'farm', startLabel: 'Pull!', hold: 1.6, span: 5.4,
    explain: 'It is sports day in the village. Each blue child pulls with 200 N. You choose the red team. The rope starts to move only if one side pulls harder.',
    params: [{ key: 'r', type: 'choice', label: 'Children in the red team', def: 2, options: [1, 2, 3].map(v => ({ v, label: String(v) })) }, { key: 'f', type: 'range', label: 'Each red child pulls', min: 100, max: 300, step: 10, dec: 0, unit: 'N', def: 200 }, { key: 'b', type: 'choice', label: 'Children in the blue team', def: 2, options: [1, 2, 3].map(v => ({ v, label: String(v) })) }].map(q => Object.assign(q, { physical: true })),
    reads: [{ k: 'r', label: 'Red team pulls', c: 'amber' }, { k: 'b', label: 'Blue team pulls', c: 'cyan' }, { k: 'n', label: 'What is left over', c: 'net' }, { k: 'x', label: 'The flag moved' }], table: true, tableTitle: 'Your matches',
    steps: ['Let 2 red children play against 2 blue children, all with 200 N.', 'Change the pull of the red children to 250 N. Who wins?', 'Put 3 blue children on. Find the red pull that gives a draw.', 'Predict: can 2 red children win against 3 blue children?'],
    remember: ['When two forces are equal and opposite, they balance. Nothing at rest starts to move.', 'When one force is bigger, the thing starts to move that way.', 'What counts is the bigger force minus the smaller force.', 'Stay safe: never wind the rope around your hand or your body.'],
    auto: [{ set: { r: 2, f: 200, b: 2 }, say: 'Everybody pulls hard, but nothing moves: 400 N against 400 N.' }, { set: { r: 2, f: 250, b: 2 }, say: 'Red pulls 100 N harder. The rope starts to move to red.' }, { set: { r: 2, f: 250, b: 3 }, say: 'Three blue children pull with 600 N. Now blue wins.' }, { set: { r: 2, f: 300, b: 3 }, say: '2 × 300 N against 3 × 200 N: balanced again.' }],
    note: 'Simplified: rope and children count as one thing, and "pull" is the force that a team gets by pushing its feet against the ground.',
    cam: { target: [0, .6, -.1], dir: [.1, .15, 1], w: 5.5, h: 1.9, wNarrow: 5.2, min: .3, max: 1.4, floor: .1 },
    make(s, B) {
      const { g, b } = B; g.scale.setScalar(U);
      const sand = K.canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#c79f6c'; c.fillRect(0, 0, w, h); K.noise(c, w, h, 16000, 5, .12); }); g.add(K.mesh(new T.PlaneGeometry(26, 2.7).rotateX(-HP), new T.MeshStandardMaterial({ map: sand, roughness: 1 }), [0, .004, .1], null, false)); const wh = M.satin(0xf7f6ee); for (const x of [-WIN, 0, WIN]) b.add(new T.PlaneGeometry(x ? .07 : .045, 1.9).rotateX(-HP), x ? wh : M.satin(0xffc53a), [x, .012, .1]);
      // bunting on two poles behind the players
      for (const x of [-4.4, 4.4]) b.add(K.cyl(.035, .045, 3.3, 16), M.wood(), [x, 1.65, -1.9]); const sag = x => 3.15 - .3 * (1 - x * x / 19.4); b.add(K.tube(Array.from({ length: 13 }, (_, i) => { const x = -4.4 + i * 8.8 / 12; return [x, sag(x), -1.9]; }), .012, 80, 6), M.satin(0xf2ead8)); const flagG = new T.Shape([[-.13, 0], [.13, 0], [0, -.27]].map(p => new T.Vector2(...p))), fg = K.metricUV(new T.ShapeGeometry(flagG).toNonIndexed()); const bun = [0xe0483e, 0xffc53a, 0x2f9e5a, 0x2f6fd0, 0xf2f2ee].map(c => K.once('bunt' + c, () => new T.MeshStandardMaterial({ color: c, roughness: .9, side: T.DoubleSide }))); for (let i = 0; i < 25; i++) { const x = -4.1 + i * .342; b.add(fg, bun[i % 5], [x, sag(x), -1.9 + .01 * (i % 2)], [.12 * Math.sin(i * 2.1), 0, 0]); }
      const board = LAB.signpost(g, b, 0, 2.05, -1.75, 2.7, .95, 900);
      // rope with a red flag in the middle
      const twist = K.canvasTex(64, 64, (c, w) => { c.fillStyle = '#d9b980'; c.fillRect(0, 0, w, w); c.strokeStyle = '#8f6a34'; c.lineWidth = 9; for (const d of [-64, 0, 64]) { c.beginPath(); c.moveTo(d, 0); c.lineTo(d + 64, 64); c.stroke(); } }, { repeat: [2, 60] }), rm = new T.MeshStandardMaterial({ map: twist, roughness: .9 }), rope = new T.Group(), line = K.mesh(new T.CylinderGeometry(.021, .021, 1, 14), rm, null, [0, 0, HP]); g.add(rope); rope.add(line);
      const tail = [-1, 1].map(d => { const m = K.mesh(K.tube([[0, 0, 0], [.14 * d, -.05, .01], [.36 * d, -.5, .03], [.52 * d, -.84, .05], [.75 * d, -.898, .08], [1.05 * d, -.9, .02], [1.35 * d, -.9, .1]], .021, 70, 12, false, .5), M.matte(0xc9a86c)); rope.add(m); return m; }), fl = new K.Batch(), rib = new T.Group(); fl.add(K.cyl(.032, .032, .1, 20), M.cloth(0xe0302e), [0, 0, 0], [0, 0, HP]).add(K.extrude([[-.05, 0], [.05, 0], [.075, -.34], [0, -.27], [-.075, -.34]], .012, .003), M.cloth(0xe0302e), [0, -.01, .02]); fl.build(rib); rope.add(rib);
      const LOOK = [[{ shirt: 0xe0483e, trousers: 0x2a3247, height: 1.55, skin: 0xa86c44 }, { shirt: 0xe0483e, trousers: 0x51331f, girl: true, height: 1.5, skin: 0xc08a5c }, { shirt: 0xe0483e, trousers: 0x2a3247, shorts: true, height: 1.6, skin: 0x8a5836 }], [{ shirt: 0x2f6fd0, trousers: 0x3a3f46, girl: true, height: 1.52, skin: 0xb57a50 }, { shirt: 0x2f6fd0, trousers: 0x23304a, height: 1.58, skin: 0x92603c }, { shirt: 0x2f6fd0, trousers: 0x5a4632, shorts: true, height: 1.5, skin: 0xc68e62 }]];
      const kids = LOOK.map((L, t) => L.map((o, i) => { const p = LAB.person(g, o); p.rotation.y = t ? Math.PI : 0; p.zo = (i % 2 ? -.2 : .2) * (t ? -1 : 1); return p; })), aR = K.vec(K.FORCE, .038), aB = K.vec(K.SPEED, .038); g.add(aR, aB);
      const pull = () => [s.P.r * s.P.f, s.P.b * BLUE], calc = () => { const [r, l] = pull(), n = l - r, a = n / (MC * (s.P.r + s.P.b)), tw = n ? Math.sqrt(2 * WIN / Math.abs(a)) : 0; return { r, l, n, a, tw }; }, X = () => { const t = Math.max(0, s.t - T0); return q.n ? Math.sign(q.a) * Math.min(WIN, Math.abs(q.a) * t * t / 2) : 0; }; let q = null;
      return {
        fresh() { q = calc(); s.tmax = q.n ? T0 + q.tw + .8 : 3.8; },
        after() { if (s.done && LAB.app.mode === 'manual') s.note([s.P.r + ' × ' + s.P.f + ' N', s.P.b + ' × ' + BLUE + ' N', q.n ? Math.abs(q.n) + ' N' : '0 N', q.n ? q.n < 0 ? 'Red' : 'Blue' : 'draw']); },
        sync() {
          const x = X(), t = s.t, on = K.smooth(t / T0), mv = q.n && t > T0 && Math.abs(x) < WIN, v = mv ? Math.abs(q.a) * (t - T0) : 0, n = [s.P.r, s.P.b]; rope.position.set(x, HY, 0);
          kids.forEach((team, k) => team.forEach((p, i) => {
            const d = k ? 1 : -1; p.visible = i < n[k]; if (!p.visible) return; const wob = on * .014 * Math.sin(s.k * 13 + i * 2 + k * 4), win = q.n && (k ? 1 : -1) * q.n > 0, done = s.done && q.n, le = K.lerp(.08, win || !mv ? .46 : .3, on), kk = p.body.scale.x, c = (X1 + i * GAP); p.position.set(x + d * (c + .3), 0, p.zo);
            const zh = (k ? p.zo : -p.zo) / kk, y = HY / kk, foot = j => { const base = K.lerp(j ? -.02 : .06, j ? -.02 : .3, on), w = LAB.gait(Math.abs(x) + i * .37 + k * .2, j, .34, .09), m = mv ? K.smooth(v / .25) : 0; return [base + (win ? -1 : 1) * w[0] * m * .8, .07 + (w[1] - .07) * m, j ? .08 : -.08]; };
            p.pose({ hip: [K.lerp(-.02, -.14, on) + wob, K.lerp(.76, .67, on)], lean: -le, feet: [foot(0), foot(1)], hands: [[.27, y, zh - .01], [.03, y, zh + .01]], head: .05, elbowTo: [[-.4, -1, -.3], [-.4, -1, .3]] });
          }));
          const L = X1 + (n[0] - 1) * GAP + .3, R = X1 + (n[1] - 1) * GAP + .3; line.scale.y = L + R; line.position.x = (R - L) / 2; tail[0].position.x = -L; tail[1].position.x = R; rib.rotation.z = -.25 * Math.sign(q.a || 0) * Math.min(1, v) + .03 * Math.sin(s.k * 5);
          const A = f => t ? (.16 + f / 900 * .95) * on : 0; aR.put([x - .13, 1.18, 0], [-1, 0, 0], A(q.r)); aB.put([x + .13, 1.18, 0], [1, 0, 0], A(q.l));
          board.set([q.r, q.l, s.done, t > 0].join(), (c, w, h) => { const tx = (a, X, Y, z, col, al = 'center') => { c.fillStyle = col; c.textAlign = al; c.font = `800 ${h * z}px system-ui,sans-serif`; c.fillText(a, X, Y); }, bar = (f, d, col) => { c.fillStyle = col; const W = w * .45 * f / 900; c.fillRect(d < 0 ? w / 2 - W : w / 2, h * .52, W, h * .16); }; tx('RED', w * .06, h * .2, .15, '#ff8d86', 'left'); tx('BLUE', w * .94, h * .2, .15, '#8fc4ff', 'right'); tx(q.r + ' N', w * .06, h * .42, .2, '#fff', 'left'); tx(q.l + ' N', w * .94, h * .42, .2, '#fff', 'right'); bar(q.r, -1, '#ff4b4b'); bar(q.l, 1, '#3d8dff'); c.fillStyle = '#fff'; c.fillRect(w / 2 - 3, h * .47, 6, h * .26); tx(!t ? 'READY?' : !s.done ? 'PULL!' : q.n ? (q.n < 0 ? 'RED' : 'BLUE') + ' WINS' : 'DRAW', w / 2, h * .93, .19, '#ffc861'); });
        },
        clock: () => s.t ? 't = ' + F(s.t, 1) + ' s' : 'ready',
        read() {
          const x = X(), t = s.t, w = q.n < 0 ? 'Red' : 'Blue', o = q.n < 0 ? 'blue' : 'red';
          const V = !t ? ['equation', 'The teams hold the rope', 'Compare the two pulls first. Which way will the rope move?'] : t < T0 ? ['equation', 'They lean back and pull', 'Their feet push against the ground.'] : !q.n ? ['equation rest', 'Balanced: nobody moves', `${q.r} N to the left and ${q.l} N to the right are equal and opposite. Nothing is left over.`] : !s.done ? ['equation', `${w} pulls ${Math.abs(q.n)} N harder`, `The pulls are not balanced. The rope starts to move to the ${w.toLowerCase()} side.`] : ['equation rest', `${w} wins`, `${Math.max(q.r, q.l)} N − ${Math.min(q.r, q.l)} N = ${Math.abs(q.n)} N. This is what moved the rope and the ${o} team.`];
          return { r: { r: '← ' + q.r + ' N', b: q.l + ' N →', n: q.n ? Math.abs(q.n) + ' N ' + (q.n < 0 ? '←' : '→') : '0 N', x: F(Math.abs(x) * 100, 0) + ' cm' + (Math.abs(x) > .005 ? x < 0 ? ' ←' : ' →' : '') }, verdict: V, table: { head: ['Red', 'Blue', 'Left over', 'Winner'], rows: s.rows.length ? s.rows : [['Start a match', '–', '–', '–']] } };
        },
        labels: [{ cls: 'amber', text: () => s.t > T0 ? q.r + ' N' : '', at: v => v.set((X() - .4) * U, 1.24 * U, 0), pr: 7, lift: 8 }, { cls: 'cyan', text: () => s.t > T0 ? q.l + ' N' : '', at: v => v.set((X() + .4) * U, 1.24 * U, 0), pr: 7, lift: 8 }, { text: () => s.t ? '' : 'Flag', at: v => v.set(0, HY * U, 0), pr: 4, lift: 22 }, { cls: 'amber', text: 'Red wins here', at: v => v.set(-WIN * U, 0, .5), pr: 3, lift: -30 }, { cls: 'cyan', text: 'Blue wins here', at: v => v.set(WIN * U, 0, .5), pr: 3, lift: -30 }]
      };
    }
  });
})();
/* ===== tabs/5-challenge ===== */
/* Tab 5: a 1 kg puck floats on an air table. Four rows of fans can push it. Five missions use force to start, stop, turn, squash and balance. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, HP = Math.PI / 2, ZERO = [0, 0, 0], one = [1, 1, 1];
  const HX = .75, HZ = .4, R = .065, Y = LAB.AIR, XB = HX - R, ZB = HZ - R, BLOW = .5, ZX = .29, FOAM = .1, WIND = 1.4, DIR = { l: [-1, 0], r: [1, 0], a: [0, -1], n: [0, 1] }, NAME = { l: 'left', r: 'right', a: 'away', n: 'near' };
  /* start place and speed of each mission; at = time when the fans start; on = how long they blow */
  const SET = { 1: { x: 0, v: 0, at: .4, on: BLOW }, 2: { x: -.68, v: .8, at: .6, on: BLOW }, 3: { x: -.68, v: .6, at: .8, on: BLOW }, 4: { x: XB - FOAM, v: 0, at: .4, on: 9 }, 5: { x: -.2, v: 0, at: .4, on: 9 } }, END = 3.4, DT = .004;
  /* Path of the puck, worked out in small steps. The rubber edge stops it. */
  const solve = (m, d, f) => { const q = SET[m], D = DIR[d] || [0, 0], P = []; let x = q.x, z = 0, vx = q.v, vz = 0, hit = null, ring = 0; for (let i = 0; i <= END / DT; i++) { const t = i * DT; P.push([x, z, Math.hypot(vx, vz)]); let ax = 0, az = 0; if (t >= q.at - 1e-9 && t < q.at + q.on - 1e-9) { ax = D[0] * f; az = D[1] * f; } if (m === 5 && t >= q.at) ax += WIND; if (m === 4 && ax > 0) { const g = q.x + Math.min(.06, f / 100); x += (g - x) * .03; vx = 0; continue; } vx += ax * DT; vz += az * DT; x += vx * DT; z += vz * DT; const X1 = m === 4 ? q.x : XB; if (x > X1 || x < -XB || z > ZB || z < -ZB) { const e = z < -ZB ? 'a' : z > ZB ? 'n' : x > X1 ? 'r' : 'l'; if (!hit) hit = { e, x, z, v: Math.abs(e === 'a' || e === 'n' ? vz : vx), t }; if (z < -ZB || z > ZB) { vz = 0; if (m === 3) vx = 0; } if (x > X1 || x < -XB) vx = 0; x = K.clamp(x, -XB, X1); z = K.clamp(z, -ZB, ZB); } } return { P, hit, vx, vz, x, z, squash: m === 4 ? (x - q.x) * 100 : 0 }; };
  const wrong = 'The fans push the wrong way. ';
  LAB.quest({
    title: 'Steer the hover puck', place: 'lab', startLabel: 'Go', hold: 1.8,
    explain: 'The 1 kg puck floats on air, so nothing slows it down. Rows of fans can push it for half a second. Choose the direction and the force.',
    params: [{ key: 'd', type: 'choice', label: 'The fans push', options: [{ v: 'l', label: '← Left' }, { v: 'r', label: '→ Right' }, { v: 'a', label: '↑ Away' }, { v: 'n', label: '↓ Near' }] }, { key: 'f', type: 'range', label: 'Force of the fans', min: 0, max: 3, step: .2, dec: 1, unit: 'N', def: .4 }],
    reads: [{ k: 'f', label: 'Force of the fans', c: 'amber' }, { k: 'a', label: 'Speed before the push' }, { k: 'v', label: 'Speed now', c: 'cyan' }, { k: 'w', label: 'What the force does', c: 'net' }],
    steps: ['Read the mission. What must the force do: start, stop, turn, squash or balance?', 'Choose the direction. Then choose the force.', 'Press Go and watch. If it fails, change one thing only.', 'A 1 N push for half a second changes the speed by 0.5 m/s. Can you plan the force?'],
    remember: ['A force along the motion makes a thing faster. Against the motion it makes it slower.', 'A force from the side changes the direction.', 'A force on a thing that cannot move away changes its shape.', 'Two equal and opposite forces balance.'],
    auto: [{ set: { m: 1, d: 'a', f: .6 }, say: 'A push starts the puck. But it is too slow to ring the bell.' }, { set: { m: 2, d: 'l', f: .8 }, say: 'A push against the motion: slower, but it does not stop.' }, { set: { m: 3, d: 'a', f: .4 }, say: 'A push from the side bends its way. It needs a stronger one.' }, { set: { m: 5, d: 'l', f: .8 }, say: 'Two forces, not equal: the bigger one still wins.' }],
    note: 'Simplified: no friction at all, and the push of the fans is the same everywhere on the table.',
    cam: { target: [.1, .2, .02], dir: [.06, .62, 1], w: 1.9, h: 1.0, wNarrow: 1.86, min: .3, max: 1.5, floor: .05 },
    missions: {
      1: { n: 'Ring the bell', q: 'The puck is at rest. Push it so that it rings the bell. The bell needs 0.5 m/s. With more than 0.8 m/s the puck jumps off the table.', use: ['d', 'f'], set: { f: .4 }, eff: 'A force can start a motion. A bigger force gives more speed.',
        check: (P, s) => { const h = s.sol.hit; return P.d !== 'a' ? wrong + 'The bell is at the far side.' : !h || h.v < .495 ? 'The bell stays silent: the puck is too slow.' : h.v > .805 ? 'Too fast! The puck would jump off the table.' : true; } },
      2: { n: 'Stop the puck', q: 'The puck comes from the left at 0.8 m/s. Make it stand still in the middle of the table.', use: ['d', 'f'], set: { f: .4 }, eff: '1.6 N for half a second took away exactly 0.8 m/s. A force against the motion can stop a thing.',
        check: (P, s) => { const v = s.sol.vx; return P.d === 'r' ? 'This push goes along the motion: the puck got faster.' : P.d !== 'l' ? 'This push comes from the side. It turns the puck, but does not stop it.' : Math.abs(v) < .02 && !s.sol.hit ? true : P.f < 1.6 ? 'It got slower, but only the edge of the table stopped it. Push harder.' : 'It stopped and then went back. The push was too strong.'; } },
      3: { n: 'Around the corner', q: 'The puck moves to the right at 0.6 m/s. Turn it into the green gate at the far side.', use: ['d', 'f'], set: { f: .4 }, eff: 'The push from the side changed the direction. The puck now moves partly right and partly away.',
        check: (P, s) => { const h = s.sol.hit; return P.d === 'n' ? wrong + 'The gate is at the far side.' : P.d !== 'a' ? 'This push changes only the speed. To turn, push from the side.' : !h || h.e !== 'a' || h.x > ZX + .045 ? 'It turned too little and missed the gate. Push harder.' : h.x < ZX - .045 ? 'It turned too much. Push more gently.' : true; } },
      4: { n: 'Squash the foam', q: 'The puck touches a foam block at the wall. Make the block 2 cm shorter. Each newton makes it 1 cm shorter.', use: ['d', 'f'], set: { f: .4 }, eff: 'The block could not move away, so the force changed its shape. 2 N made it 2 cm shorter.',
        check: (P, s) => P.d !== 'r' ? 'The puck left the foam. Push it against the block.' : Math.abs(s.sol.squash - 2) < .05 ? true : `The block got ${F(s.sol.squash, 1)} cm shorter. You need 2 cm.` },
      5: { n: 'Hold it still', q: 'A strong wind pushes the puck to the right with 1.4 N all the time. Use your fans to keep it still.', use: ['d', 'f'], set: { f: .4 }, eff: '1.4 N to the left and 1.4 N to the right balance. The puck at rest stays at rest.',
        check: (P, s) => P.d !== 'l' ? 'The wind still wins. Which direction works against it?' : Math.abs(P.f - WIND) < .05 ? true : P.f < WIND ? 'It still drifts to the right: the wind is stronger.' : 'Now your fans are stronger, and it drifts to the left.' }
    },
    make(s, B) {
      const { g, b, root } = B; LAB.airTable(root, b, HX, HZ, true);
      // rows of fans along the four edges
      const bar = {}, mk = (k, L, x, z, a) => { const q = new T.Group(), c = new K.Batch(), n = Math.round(L / .1); c.add(K.rbox(L, .05, .05, .012), M.shell(0xdfe7ee), [0, .025, -.02]).add(K.rbox(L - .02, .034, .004, .002, 1), M.black(), [0, .026, .006]); for (let i = 0; i < n; i++) { const u = (i + .5 - n / 2) * L / n; c.add(new T.TorusGeometry(.0135, .0025, 8, 24), M.steel(), [u, .026, .008]); for (let j = 0; j < 3; j++) c.add(K.rbox(.024, .004, .002, .001, 1), M.steel(), [u, .026, .0075], [0, 0, j * 1.047]); } c.build(q); const m = new T.MeshStandardMaterial({ color: 0, emissive: 0xff5a6e, emissiveIntensity: .1 }); q.add(K.mesh(K.box(L - .03, .005, .003), m, [0, .046, .0065], null, false)); q.position.set(x, Y + .012, z); q.rotation.y = a; g.add(q); bar[k] = { m, j: LAB.jet(k === 'l' || k === 'r' ? 44 : 70, k === 'l' || k === 'r' ? 2 * HX - .1 : 2 * HZ - .06, [.03, L], .0022, k.charCodeAt(0)) }; const j = bar[k].j; j.position.set(x, Y + .035, z); j.rotation.y = a - HP; root.add(j); };
      const e = .035; mk('r', 2 * HZ, -HX - e, 0, HP); mk('l', 2 * HZ, HX + e, 0, -HP); mk('a', 2 * HX, 0, HZ + e, Math.PI); mk('n', 2 * HX, 0, -HZ - e, 0);
      const puck = new T.Group(), pk = new K.Batch(); pk.add(K.lathe([[0, 0], [R * .93, 0], [R, .004], [R, .026], [R * .92, .031], [0, .031]], 64), M.paint(0xff7a12)).add(new T.TorusGeometry(R * .99, .003, 8, 64), M.black(), [0, .013, 0], [HP, 0, 0]).add(K.cyl(R * .62, R * .62, .003, 48), M.shell(0xf4f7f9), [0, .032, 0]).add(K.cyl(R * .2, R * .26, .02, 32), M.steel(), [0, .043, 0]); pk.build(puck); g.add(puck);
      // bell on a bracket at the far side
      const bell = new T.Group(), sw = new T.Group(), c = new K.Batch(), c2 = new K.Batch(); c.add(K.rbox(.1, .012, .05, .004), M.black(), [0, .006, 0]).add(K.tube([[0, 0, 0], [0, .12, 0], [0, .175, .01], [0, .185, .04], [0, .18, .055]], .006, 40, 12, false, .4), M.steel()); c.build(bell); c2.add(K.lathe([[.0, 0], [.012, 0], [.022, -.008], [.028, -.03], [.034, -.055], [.047, -.072], [.049, -.077], [.043, -.076], [.03, -.056], [.024, -.03], [0, -.012]], 44), M.brass()).add(new T.SphereGeometry(.009, 20, 14), M.steel(), [0, -.074, 0]).add(K.cyl(.002, .002, .06, 8), M.steel(), [0, -.04, 0]); c2.build(sw); sw.position.set(0, .178, .055); sw.scale.setScalar(1.15); bell.add(sw); bell.position.set(0, Y + .062, -HZ - .055); g.add(bell);
      const waves = [0, 1, 2].map(() => { const m = K.mesh(new T.TorusGeometry(1, .012, 8, 60), new T.MeshBasicMaterial({ color: 0xffd35a, transparent: true, depthWrite: false }), [0, Y + .2, -HZ + .01], null, false); g.add(m); return m; });
      // green gate for mission 3
      const gate = new T.Group(), gz = LAB.zone(new T.PlaneGeometry(.15, .11).rotateX(-HP), 0x36e07f, .65); gz.position.set(0, Y + .001, -HZ + .055); gate.add(gz); for (const x of [-.082, .082]) gate.add(K.mesh(K.cyl(.007, .007, .13, 18), M.paint(0x2fae62), [x, Y + .062, -HZ + .015]), K.mesh(new T.SphereGeometry(.0105, 20, 14), M.brass(), [x, Y + .13, -HZ + .015])); gate.position.x = ZX; g.add(gate);
      // foam block for mission 4, wind sign for mission 5
      const pore = K.canvasTex(256, 256, (q, w, h) => { const r = K.rng(9); q.fillStyle = '#5fc46a'; q.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { q.fillStyle = i % 2 ? 'rgba(20,90,40,.55)' : 'rgba(210,255,210,.35)'; q.beginPath(); q.arc(r() * w, r() * h, 1 + r() * 3.5, 0, 7); q.fill(); } }, { repeat: [6, 6] }), foam = K.mesh(K.rbox(FOAM, .055, .16, .009, 3), new T.MeshStandardMaterial({ map: pore, bumpMap: pore, bumpScale: .003, roughness: 1 })); g.add(foam);
      const mon = LAB.monitor(root, b, .42, .3, 1.08, .4, -.2, 560); const way = LAB.dashed(root, 0xffd35a, 200, .0055, .022), aF = K.vec(K.FORCE, .009), aW = K.vec(0x9fd8ff, .009), aV = K.vec(K.SPEED, .0075); root.add(aF, aW, aV);
      const pt = t => s.sol.P[Math.min(s.sol.P.length - 1, Math.round(t / DT))], blow = () => { const q = SET[s.P.m]; return s.t >= q.at && s.t < q.at + q.on && s.P.d && s.P.f > 0; };
      return {
        tmax: END, fresh() { s.sol = solve(s.P.m, s.P.d, s.P.f); },
        sync() {
          const m = s.P.m, t = s.t, p = pt(t), on = blow(), wind = m === 5 && t >= SET[5].at; puck.position.set(p[0], Y + .003, p[1]);
          for (const k in bar) { const w = on && s.P.d === k, ww = wind && k === 'r'; bar[k].j.set(s.k, w || ww, .7 + .35 * (w ? s.P.f : WIND)); bar[k].m.emissiveIntensity = w || ww ? 2.4 : .1; }
          const h = s.sol.hit, rg = m === 1 && h && h.e === 'a' && Math.abs(h.x) < .08 && h.v >= .495 && t > h.t ? t - h.t : -1; bell.visible = m === 1; sw.rotation.x = rg >= 0 ? .55 * Math.exp(-rg * 1.4) * Math.sin(rg * 16) : 0; waves.forEach((w, i) => { const u = rg - i * .22; w.visible = m === 1 && u > 0 && u < .9; w.scale.setScalar(.05 + .22 * Math.max(0, u)); w.material.opacity = .7 * Math.max(0, 1 - u / .9); });
          gate.visible = m === 3; foam.visible = m === 4; const cut = m === 4 ? Math.max(0, p[0] - SET[4].x) : 0, L = FOAM - cut; foam.scale.set(L / FOAM, 1 + cut * 1.5, 1 + cut * 2.2); foam.position.set(HX - L / 2, Y - .006 + .0275 * foam.scale.y, 0);
          const D = DIR[s.P.d] || [1, 0], al = .05 + .075 * s.P.f; aF.put([p[0] - D[0] * (R + al + .006), Y + .07, p[1] - D[1] * (R + al + .006)], [D[0], 0, D[1]], on ? al : 0); aW.put([p[0] - R - .05 - .075 * WIND - .006, Y + .07, p[1]], [1, 0, 0], wind ? .05 + .075 * WIND : 0);
          const q = pt(Math.min(END, t + .03)), dx = q[0] - p[0], dz = q[1] - p[1]; aV.put([p[0], Y + .07, p[1]], [dx, 0, dz || 1e-9], p[2] > .03 && Math.hypot(dx, dz) > 1e-4 && !(on && m !== 5) ? .05 + p[2] * .14 : 0);
          const W = []; for (let i = 0; i < 60; i++) { const a = pt(t * i / 60), c = pt(t * (i + 1) / 60); if (Math.hypot(c[0] - a[0], c[1] - a[1]) > 1e-5) W.push([a[0], Y + .002, a[1]]); } way.put(m === 4 ? [] : W);
          const pts = []; for (let i = 0; i <= 50; i++) { const u = t * i / 50; pts.push([u, pt(u)[2]]); } LAB.speedo(mon, [m, s.P.d, s.P.f, t.toFixed(1)].join(), m === 4 ? { title: 'FOAM', text: F((FOAM - cut) * 100, 1) + ' cm', T: END, max: 1.5, pts: [] } : { title: 'SPEED', text: F(p[2], 1) + ' m/s', T: END, max: 1.5, pts });
        },
        read() { const m = s.P.m, p = pt(s.t), on = blow(), f = F(s.P.f, 1) + ' N'; return { f: s.P.d ? f + ' ' + { l: '←', r: '→', a: '↑', n: '↓' }[s.P.d] : f, a: F(SET[m].v, 1) + ' m/s', v: F(p[2], 1) + ' m/s', w: !s.t || !s.P.d ? '–' : s.t < SET[m].at ? 'not on yet' : !on ? 'off again' : m === 4 ? s.P.d === 'r' ? 'squashes' : 'moves it' : m === 5 ? s.P.d === 'l' ? 'works against it' : 'does not help' : !SET[m].v ? 'starts it' : s.P.d === 'l' ? 'slows it down' : s.P.d === 'r' ? 'speeds it up' : 'turns it' }; },
        labels: [{ cls: 'amber', text: () => blow() ? 'Fans ' + F(s.P.f, 1) + ' N' : '', at: v => { const p = pt(s.t), D = DIR[s.P.d] || [0, 0]; v.set(p[0] - D[0] * .16, Y + .08, p[1] - D[1] * .16); }, pr: 7, lift: 24 }, { cls: 'cyan', text: () => s.P.m === 5 && s.t >= SET[5].at ? 'Wind 1.4 N' : '', at: v => v.set(pt(s.t)[0] - .16, Y + .08, pt(s.t)[1]), pr: 6, lift: -44 }, { text: () => s.P.m === 1 ? 'Bell' : '', at: v => v.set(.05, Y + .2, -HZ - .02), pr: 5, lift: 12 }, { text: () => s.P.m === 3 ? 'Gate' : '', at: v => v.set(ZX, Y + .13, -HZ), pr: 5, lift: 14 }, { text: () => s.P.m === 4 ? 'Foam block' : '', at: v => v.set(HX - .05, Y + .06, 0), pr: 5, lift: 22 }, { text: () => s.t ? '' : 'Puck, 1 kg', at: v => v.set(pt(0)[0], Y + .03, 0), pr: 4, lift: -44 }]
      };
    }
  });
})();
