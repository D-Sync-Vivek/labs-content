/**
 * Copies the shared kit (tools/kit) into every lab bundle so each lab folder stays self-contained
 * for upload, while the shared code is edited in one place.
 *
 *   node lab-content/tools/sync-kit.js
 *
 * For each folder with a lab.json:
 *   simulation/css/style.css, simulation/js/common.js, simulation/js/main.js   ← kit/simulation
 *   badge/js/three.min.js, badge/js/three.LICENSE.txt, badge/js/badge-engine.js ← kit/badge
 *   badge/index.html (only for labs whose badge uses the engine: badge/js/badge.js calls BADGE.create)
 */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const KIT = path.join(__dirname, "kit");

function labs(dir, out = []) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!d.isDirectory() || d.name === "tools" || d.name.startsWith(".")) continue;
    const p = path.join(dir, d.name);
    if (fs.existsSync(path.join(p, "lab.json"))) out.push(p);
    else labs(p, out);
  }
  return out;
}

function copy(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function badgePage(meta) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Badge: ${escape(meta.title)}</title>
  <style>
    html, body { margin: 0; height: 100%; overflow: hidden; background: radial-gradient(circle at 50% 40%, #ffffff 0%, #eef2f8 75%); }
    canvas { display: block; width: 100%; height: 100%; touch-action: none; cursor: grab; }
    canvas:active { cursor: grabbing; }
  </style>
</head>
<body>
  <canvas id="c" aria-label="3D badge: ${escape(meta.badge.name)}. Drag to rotate."></canvas>
  <script src="js/three.min.js"></script>
  <script src="js/badge-engine.js"></script>
  <script src="js/badge.js"></script>
</body>
</html>
`;
}

let n = 0;
for (const lab of labs(ROOT)) {
  const meta = JSON.parse(fs.readFileSync(path.join(lab, "lab.json"), "utf8"));
  if (meta.simulation?.framework === "lab3d") {
    console.log("kept LAB3D runtime", path.relative(ROOT, lab));
    continue;
  }
  for (const f of ["css/style.css", "js/common.js", "js/main.js"]) copy(path.join(KIT, "simulation", f), path.join(lab, "simulation", f));
  for (const f of ["three.min.js", "three.LICENSE.txt", "badge-engine.js"]) copy(path.join(KIT, "badge/js", f), path.join(lab, "badge/js", f));
  const badgeJs = path.join(lab, "badge/js/badge.js");
  if (fs.existsSync(badgeJs) && fs.readFileSync(badgeJs, "utf8").includes("BADGE.create")) {
    fs.writeFileSync(path.join(lab, "badge/index.html"), badgePage(meta));
  }
  n++;
  console.log("synced", path.relative(ROOT, lab));
}
console.log(`${n} lab(s) synced`);
