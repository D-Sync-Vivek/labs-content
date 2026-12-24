Plant Tissues for Growth, Support and Transport
Class 9 Biology, Chapter 3: Tissues in Action

Unzip the whole folder, then open index.html in a recent version of Chrome, Edge, Firefox or Safari.
No internet connection is needed. Keep the assets and js folders next to index.html.

index.html                page frame. The first style block is the shared project style, unchanged.
                          The second style block holds only the additions this lab needs.
js/three.min.js           three.js r128 (MIT License)
js/lab.js                 movements, controls and drawing. Includes three.js r128 OrbitControls (MIT License)
assets/plant-tissue-models.js   the 3D models, made in Blender

Roots, wood, the bending stem and the tree trunk change their shape, so the lab calculates them while it runs.

How the lab calculates
Growth    roots 8 mm a day, grass 7 mm a day, wood 9 mm in width a year.
Support   the full bending line of a clamped round stem (15 cm, 6 mm thick) that carries its own
          weight and a load. Stiffness: parenchyma 6 MPa fresh and 0.3 MPa wilted, collenchyma ring
          80 and 55 MPa, fibre caps 15 000 MPa. These are typical orders of size.
Water     speed = water lost by the leaves / open area of the xylem (3 square millimetres).
          0.03 ml an hour without leaves, plus 0.15 ml for each leaf, or 0.35 ml with the fan.
Food      after a ring cut the root store empties evenly in 6 weeks; the times are chosen for the lab.
