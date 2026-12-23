Observing Structural Traits
Class 9 Biology, Chapter 12: Patterns in Life

Unzip the whole folder, then open index.html in a recent version of Chrome, Edge, Firefox or Safari.
No internet connection is needed. Keep the assets and js folders next to index.html.

index.html                  page frame. The first style block is the shared project style, unchanged.
                            The second style block holds only the additions this lab needs.
js/three.min.js             three.js r128 (MIT License)
js/lab.js                   movements, controls and drawing. Includes three.js r128 OrbitControls (MIT License)
assets/structure-models.js  the 3D models, made in Blender

How the lab decides
Mirror     7000 points on the surface of each model. A third of them are mirrored in steps of 3 degrees. The fit is
           the share that finds another point within 0.04 of the size of the picture. From 93 percent it counts.
Plants     typical parts of monocots and dicots. They come from different plants. There are exceptions.
Support    simplified skeletons. The piece of earthworm keeps its volume: thickness = 1 / square root of length.
Drop       shape: part of a ball with the edge angle of the surface, always with the same volume. Edge angles
           160, 150, 135 and 90 degrees and rolling from 4, 10 and 18 degrees are rounded example values.
           Rolling and falling are slowed down.
Beaks      bite force x distance from the hinge = constant. Mean bite forces measured in the wild for three
           Galapagos finches: 4.7, 7.2 and 26.6 N (https://pmc.ncbi.nlm.nih.gov/articles/PMC2830229).
           The lab places them at the tip of the beak. The seed forces 5, 20 and 45 N are example values.
