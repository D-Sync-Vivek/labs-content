Animal Tissues: Epithelial, Muscular, Nervous, Connective
Class 9 Biology, Chapter 3: Tissues in Action

Unzip the whole folder, then open index.html in a recent version of Chrome, Edge, Firefox or Safari.
No internet connection is needed. Keep the assets and js folders next to index.html.

index.html                page frame. The first style block is the shared project style, unchanged.
                          The second style block holds only the additions this lab needs.
js/three.min.js           three.js r128 (MIT License)
js/lab.js                 movements, controls and drawing. Includes three.js r128 OrbitControls (MIT License)
assets/animal-tissue-models.js   the 3D models, made in Blender

The samples in the testing machine change their shape, so the lab calculates them while it runs.

How the lab calculates
Linings   time = thickness squared / (2 x 2e-9 m2/s), diffusion of oxygen in water;
          thickness 0.5, 10, 50 and 100 micrometres. The rubbing test is a simple model.
Muscles   each signal starts a pull that rises and fades: about 0.1 s skeletal, 0.4 s heart,
          several seconds smooth muscle. Heart muscle ignores signals for 0.3 s after a beat
          and beats by itself every 0.85 s. Skeletal muscle tires with use.
Nerves    with fatty cover 15 m/s (pain) and 80 m/s (to the muscle), without cover 1 m/s;
          2 ms in the spinal cord, 150 ms for a decision of the brain, 30 ms for the muscle.
Machine   sample 1 cm long, 1 cm2 thick. Stiffness: bone 10 000 MPa; tendon 600 MPa pulled and
          1 MPa pressed; cartilage 1 MPa pressed and 8 MPa pulled; fat 0.003 MPa. Soft tissues get
          stiffer when they are squeezed. Values for cartilage, fat and tearing are rough.
