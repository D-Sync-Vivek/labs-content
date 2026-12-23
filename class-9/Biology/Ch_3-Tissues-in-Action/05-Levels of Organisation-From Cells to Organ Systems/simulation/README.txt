Levels of Organisation: From Cells to Organ Systems
Class 9 Biology, Chapter 3: Tissues in Action

Unzip the whole folder, then open index.html in a recent version of Chrome, Edge, Firefox or Safari.
No internet connection is needed. Keep the assets and js folders next to index.html.

index.html                page frame. The first style block is the shared project style, unchanged.
                          The second style block holds only the additions this lab needs.
js/three.min.js           three.js r128 (MIT License)
js/lab.js                 movements, controls and drawing. Includes three.js r128 OrbitControls (MIT License)
assets/levels-models.js   the 3D models, made in Blender

How the lab calculates
Team      oxygen delivered = blood pumped x oxygen per litre x share taken out.
          Needs: 0.25 L/min at rest, 1.0 fast walk, 2.6 hard run. 200 mL oxygen in a litre of healthy blood.
          Share taken out 25, 50 and 70 %, at most 80 %. Blood per beat 70, 100 and 120 mL. The heart pumps
          at most 20 L/min. Weak lungs: 75 % oxygen in the blood. Thin blood: 50 %. Weak heart: at most
          5 L/min and 45 mL per beat. The faults and the numbers for walking are examples.
Ball      oxygen spreads from the surface; steady state for a ball whose cells use 250 mL/min per 70 kg.
          Diffusion constant 11e-6 cm2/(atm min), 0.21 atm oxygen in the water. The largest ball without
          dead cells is then about 0.6 mm from the surface to the centre.
          Time to the centre = distance squared / (2 x 2e-9 m2/s). Cells of 0.01 mm.
