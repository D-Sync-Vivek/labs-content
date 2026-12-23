How Tissues Support Body Functions
Class 9 Biology, Chapter 3: Tissues in Action

Unzip the whole folder, then open index.html in a recent version of Chrome, Edge, Firefox or Safari.
No internet connection is needed. Keep the assets and js folders next to index.html.

index.html                page frame. The first style block is the shared project style, unchanged.
                          The second style block holds only the additions this lab needs.
js/three.min.js           three.js r128 (MIT License)
js/lab.js                 movements, controls and drawing. Includes three.js r128 OrbitControls (MIT License)
assets/tissues-at-work-models.js   the 3D models, made in Blender

How the lab calculates
Heel      force under the foot = mass x 9.81 / number of feet. Tendon pull x 5 cm = that force x 12 cm.
          The ankle carries the sum of both. The weight of the foot itself is left out.
Gut       share taken in = 1 - exp(-k x time). k = 1 per hour for the healthy gut (assumed), 1/6.5 of it
          without villi, 0.2 with resting muscle, 0.05 with standing blood (both assumed).
Blood     flow = start value x width^4 at equal pressure. Start: 1.2 L/min muscles, 1.4 L/min digestive organs.
Heat      1.8 m2 of skin, no clothes, still air: 7.9 W/m2K from skin to air; fat 0.19 W/mK, skin 2 mm at
          0.45 W/mK; blood in the skin adds 5 (narrow) or 60 W/m2K (wide), estimated. The body makes 100 W;
          70 kg with 3470 J/kgK. Sweat 0.1 or 0.3 L/h x 2.43 MJ/kg = 68 or 203 W.
Cut       new skin moves 0.3 mm a day from each edge (rough). Scar strength 3 % at day 7, 10 % at day 14,
          20 % at day 21 (typical values).
