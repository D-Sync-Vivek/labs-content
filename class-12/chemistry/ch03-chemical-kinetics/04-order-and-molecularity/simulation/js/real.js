/*
 * real.js — true-to-life materials and instruments. Loaded after the kit, parts and shell, so that the glass, liquids,
 * displays, dial and graph used by the experiments come from here.
 */
(function () {
  'use strict';
  const L = window.LAB3D, P = window.Parts, B = window.Bench, { block, cyl, at } = P, std = (c, r, m, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m || 0 }, o)), steel = () => std(0xc3c8cc, .28, 1), black = r => std(0x1b1e22, r == null ? .5 : r);

  /* what shiny things reflect: a room with tall windows on the left and a lamp above */
  let env = null; L.env = () => { if (env) return env; const s = new THREE.Scene(), pane = (w, h, c, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; s.background = new THREE.Color(.34, .33, .31); for (const z of [-3.2, 0, 3.2]) for (const y of [.4, 3.1]) pane(2.6, 2.3, [5.5, 6, 6.6], -8, y, z); pane(5, 1.1, [5, 4.8, 4.4], 1, 7.5, 1); pane(9, 5, [.62, .55, .46], 8, 1, 0); pane(16, 16, [.3, .22, .15], 0, -5, 0); const p = new THREE.PMREMGenerator(L.renderer()); env = p.fromScene(s, .015).texture; p.dispose(); return env; };

  /* thin glass: almost invisible face-on, bright where it reflects, darker at its rim */
  L.MAT.glass = o => { const k = (o && o.opacity) || .3, m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, metalness: 0, ior: 1.5, transparent: true, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.25 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
    float rim = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.6), lit = clamp(max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b)), 0., 1.);
    gl_FragColor = vec4(totalSpecular + vec3(.62, .70, .74) * rim * .7, clamp(${(k * .16).toFixed(3)} + rim * .62 + lit * .85, 0., .96));`); }; return m; };
  /* liquid: light passes through, bends and takes the colour with it */
  L.MAT.liquid = c => new THREE.MeshPhysicalMaterial({ color: c == null ? 0xf4f9fb : c, roughness: .02, metalness: 0, transmission: 1, ior: 1.33, thickness: .35, side: THREE.FrontSide, envMapIntensity: .8, specularIntensity: .7 });

  /* a box with rounded edges */
  const rbox = (w, h, d, r, mat) => { const x = w / 2 - r, y = h / 2 - r, s = new THREE.Shape(); s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.absarc(x, -y, r, -Math.PI / 2, 0); s.lineTo(w / 2, y); s.absarc(x, y, r, 0, Math.PI / 2); s.lineTo(-x, h / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.lineTo(-w / 2, -y); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); const b = Math.min(r, d / 4) * .8, g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelThickness: b, bevelSize: b * .6, bevelOffset: -b * .6, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 0, -(d - 2 * b) / 2); return new THREE.Mesh(g, mat); };
  /* steel rod on a heavy foot */
  const stand = (st, x, z, h) => { st.add(at(rbox(.5, .32, .05, .04, black(.45)), x, .03, z)).rotation.x = -Math.PI / 2; st.add(at(cyl(.022, h, steel()), x, h / 2 + .04, z)); };
  /* soft dark patch where something touches the bench, and light thrown through coloured liquid */
  const blob = L.canvasTex(128, 128, c => { const g = c.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const patch = (st, x, y, z, w, d, color, a) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blob, color, transparent: true, opacity: a, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; st.add(at(m, x, y, z), false); return m; };

  /* shallow steel tray under the apparatus */
  B.slab = (st, x, w, d) => { d = d || 1.05; patch(st, x + .1, .004, .03, w * 1.16, d * 1.32, 0x140c06, .55); const m = std(0xd3d7da, .34, .75); st.add(at(block(w, .025, d, m), x, .02, 0)); for (const [a, b, c, e] of [[w, .02, 0, d / 2], [w, .02, 0, -d / 2], [.02, d, w / 2, 0], [.02, d, -w / 2, 0]]) st.add(at(block(a, .06, b, m), x + c, .035, e)); };

  /* seven-segment display behind dark glass */
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '–': 'g' };
  function digits(c, W, H, text) {
    c.fillStyle = '#0d1110'; c.fillRect(0, 0, W, H); const h = H * .62, w = h * .52, t = h * .105, y = (H - h) / 2, ch = [...text], wide = q => q === '.' ? w * .36 : q === ' ' ? w * .4 : /[a-z]/i.test(q) ? w * .85 : w * 1.32, tot = ch.reduce((a, q) => a + wide(q), 0), k = Math.min(1, W * .9 / tot); c.save(); c.translate(W / 2 - tot * k / 2 + w * .16 * k, 0); c.scale(k, 1); c.transform(1, 0, -.09, 1, H * .045, 0); let x = 0;
    const S = { a: [0, 0, 1, 0], g: [0, .5, 1, .5], d: [0, 1, 1, 1], f: [0, 0, 0, .5], e: [0, .5, 0, 1], b: [1, 0, 1, .5], c: [1, .5, 1, 1] }, bar = (s, on) => { const [x0, y0, x1, y1] = S[s], v = x0 === x1, g = t * .62; c.strokeStyle = on ? '#ff5a3c' : 'rgba(255,90,60,.07)'; c.lineWidth = t; c.lineCap = 'butt'; c.shadowColor = '#ff3a1c'; c.shadowBlur = on ? h * .11 : 0; c.beginPath(); c.moveTo(x + x0 * w + (v ? 0 : g), y + y0 * h + (v ? g : 0)); c.lineTo(x + x1 * w - (v ? 0 : g), y + y1 * h - (v ? g : 0)); c.stroke(); };
    for (const q of ch) { if (q === '.') { c.fillStyle = '#ff5a3c'; c.shadowColor = '#ff3a1c'; c.shadowBlur = h * .1; c.fillRect(x - w * .07, y + h - t * .6, t * 1.15, t * 1.15); } else if (SEG[q]) { for (const s of 'abcdefg') if (!SEG[q].includes(s)) bar(s, false); for (const s of SEG[q]) bar(s, true); } else if (q !== ' ') { c.fillStyle = '#ff5a3c'; c.shadowBlur = h * .08; c.font = '600 ' + h * .62 + 'px system-ui'; c.textBaseline = 'alphabetic'; c.fillText(q, x, y + h); } x += wide(q); } c.restore(); c.shadowBlur = 0;
  }
  B.lcd = (st, x, y, z, w) => { const h = w * .34, tex = L.canvasTex(512, 174, () => { }), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); st.add(at(rbox(w + .13, h + .13, .16, .04, black(.42)), x, y, z - .07)); st.add(at(face, x, y, z + .012), false); const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), L.MAT.glass({ opacity: .1 })); pane.renderOrder = 7; st.add(at(pane, x, y, z + .02), false); let last = ''; return t => { if (t !== last) { last = t; digits(tex.userData.g, 512, 174, t); tex.needsUpdate = true; } }; };

  /* stopwatch: chrome case, printed face, domed glass, crown */
  const dial = P.dial; P.dial = (st, x, y, z, max, step, unit) => { const g = dial(st, x, y, z, max, step, unit); g.children[0].material = std(0xd9dde0, .16, 1); { const map = g.children[1].material.map; g.children[1].material = std(0xffffff, .55, 0, { map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .32 }); } const ring = new THREE.Mesh(new THREE.TorusGeometry(.285, .026, 16, 64), std(0xe2e6e9, .12, 1)); ring.position.z = .045; const dome = new THREE.Mesh(new THREE.SphereGeometry(.6, 40, 12, 0, Math.PI * 2, 0, .475), L.MAT.glass({ opacity: .12 })); dome.rotation.x = Math.PI / 2; dome.position.z = -.465; dome.renderOrder = 7; g.add(ring, dome, at(cyl(.03, .07, steel()), 0, .345, 0), at(cyl(.05, .05, steel()), 0, .395, 0)); const s = at(cyl(.022, .06, steel()), .22, .27, 0); s.rotation.z = -.7; g.add(s); return g; };

  /* the graph is shown on a slim monitor. The drawing itself is unchanged. */
  const board = P.board; P.board = (st, x, y, z, w, h, turn) => { const g = board(st, x, y, z, w, h, turn), [frame, face, ...legs] = [...g.children]; frame.visible = false; legs.forEach(l => { l.visible = false; }); const shell = rbox(w + .1, h + .1, .07, .035, black(.38)); shell.position.z = -.045; shell.castShadow = true; const low = y - h / 2, neck = at(rbox(.26, low + .5, .05, .02, steel()), 0, -h / 2 - low / 2 + .2, -.1), foot = rbox(1.0, .5, .035, .12, steel()); foot.rotation.x = -Math.PI / 2; at(foot, 0, -y + .022, -.02); neck.castShadow = foot.castShadow = true; g.add(shell, neck, foot); patch(st, x + .05, .004, z + .05, 1.7, .9, 0x140c06, .5); return g; };

  /* reaction chamber: glass panes in a steel frame */
  const box = P.box; P.box = (st, x, y, z, w, h, d, colors, max) => { const b = box(st, x, y, z, w, h, d, colors, max), m = steel(); st.root.children[st.root.children.length - 2].material = std(0xe9ebea, .35); b.box.children[1].visible = false; b.box.children[0].material = L.MAT.glass({ opacity: .1 }); b.box.children[0].renderOrder = 6; const Y = y + h / 2; for (const a of [-1, 1]) for (const c of [-1, 1]) { st.add(at(cyl(.016, h, m), x + a * w / 2, Y, z + c * d / 2)); const p = cyl(.016, w, m); p.rotation.z = Math.PI / 2; st.add(at(p, x, Y + a * h / 2, z + c * d / 2)); const q = cyl(.016, d, m); q.rotation.x = Math.PI / 2; st.add(at(q, x + a * w / 2, Y + c * h / 2, z)); } b.sw.meshes.forEach(k => { k.material.roughness = .22; k.material.envMapIntensity = .9; k.castShadow = true; }); return b; };
  window.Real = { rbox, stand, patch, steel, black, std };
})();
