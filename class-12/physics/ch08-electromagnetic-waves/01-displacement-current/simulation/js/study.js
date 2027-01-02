/* The study material of this lab, shown under "Learn". Made from study-material.json. */
LAB.study = [
 {
  "t": "A hole in the wire",
  "h": "<p>Charge a capacitor with a battery. A current flows through the wires, but between the two plates there is a <b>gap</b>. No charge crosses it. 🔋</p><p>A current makes a magnetic field around itself. So we expect: a compass turns at the wire, but not at the gap.</p><p>But the compass at the gap <b>turns too</b>! What kind of current is there?</p>"
 },
 {
  "t": "The secret: a changing field",
  "h": "<p>While the plates are charging, the electric field between them <b>grows</b>.</p><p>James Clerk Maxwell had the idea: a changing electric field acts like a current. He called it the <b>displacement current</b>, <math displaystyle=\"true\"><mrow><msub><mi>i</mi><mi>d</mi></msub></mrow></math>.</p><ul><li>wire: charges move, <em>conduction current</em> <math displaystyle=\"true\"><mrow><msub><mi>i</mi><mi>c</mi></msub></mrow></math></li><li>gap: the field changes, <em>displacement current</em> <math displaystyle=\"true\"><mrow><msub><mi>i</mi><mi>d</mi></msub></mrow></math></li></ul><p>Both make a magnetic field in the same way.</p>"
 },
 {
  "t": "The formula",
  "h": "<p>The displacement current depends on how fast the electric flux <math displaystyle=\"true\"><mrow><msub><mi>Φ</mi><mi>E</mi></msub></mrow></math> changes:</p><div class=\"eq\"><math display=\"block\"><mrow><msub><mi>i</mi><mi>d</mi></msub><mo>=</mo><msub><mi>ε</mi><mn>0</mn></msub><mfrac><mrow><mi>d</mi><msub><mi>Φ</mi><mi>E</mi></msub></mrow><mrow><mi>d</mi><mi>t</mi></mrow></mfrac></mrow></math></div><p>Between flat plates with area <math displaystyle=\"true\"><mrow><mi>A</mi></mrow></math> this is <math displaystyle=\"true\"><mrow><msub><mi>i</mi><mi>d</mi></msub><mo>=</mo><msub><mi>ε</mi><mn>0</mn></msub><mi>A</mi><mfrac><mrow><mi>d</mi><mi>E</mi></mrow><mrow><mi>d</mi><mi>t</mi></mrow></mfrac></mrow></math>.</p><p><b>Example:</b> larger plates, same current. The field grows more slowly, but over a larger area. So <math displaystyle=\"true\"><mrow><msub><mi>i</mi><mi>d</mi></msub></mrow></math> stays the same.</p>"
 },
 {
  "t": "No hole any more",
  "h": "<p>On the plates, the charge is <math displaystyle=\"true\"><mrow><mi>Q</mi><mo>=</mo><msub><mi>ε</mi><mn>0</mn></msub><mi>E</mi><mi>A</mi><mo>=</mo><msub><mi>ε</mi><mn>0</mn></msub><msub><mi>Φ</mi><mi>E</mi></msub></mrow></math>. So</p><div class=\"eq\"><math display=\"block\"><mrow><msub><mi>i</mi><mi>d</mi></msub><mo>=</mo><msub><mi>ε</mi><mn>0</mn></msub><mfrac><mrow><mi>d</mi><msub><mi>Φ</mi><mi>E</mi></msub></mrow><mrow><mi>d</mi><mi>t</mi></mrow></mfrac><mo>=</mo><mfrac><mrow><mi>d</mi><mi>Q</mi></mrow><mrow><mi>d</mi><mi>t</mi></mrow></mfrac><mo>=</mo><msub><mi>i</mi><mi>c</mi></msub></mrow></math></div><p>The displacement current in the gap is exactly as large as the current in the wire.</p><p><b>Common mistake:</b> a strong field does not make a displacement current. Only a <b>changing</b> field does. In a full capacitor <math displaystyle=\"true\"><mrow><msub><mi>i</mi><mi>d</mi></msub><mo>=</mo><mn>0</mn></mrow></math>.</p>"
 },
 {
  "t": "Ampere and Maxwell",
  "h": "<p>Ampere's law knew only the current of moving charges. Maxwell added the missing part:</p><div class=\"eq\"><math display=\"block\"><mrow><mo>∮</mo><mover accent=\"true\"><mi>B</mi><mo stretchy=\"false\">→</mo></mover><mo>·</mo><mi>d</mi><mover accent=\"true\"><mi>l</mi><mo stretchy=\"false\">→</mo></mover><mo>=</mo><msub><mi>μ</mi><mn>0</mn></msub><mo>(</mo><msub><mi>i</mi><mi>c</mi></msub><mo>+</mo><msub><mi>ε</mi><mn>0</mn></msub><mfrac><mrow><mi>d</mi><msub><mi>Φ</mi><mi>E</mi></msub></mrow><mrow><mi>d</mi><mi>t</mi></mrow></mfrac><mo>)</mo></mrow></math></div><p>Now the law gives the same result at the wire and at the gap. It is called the <b>Ampere-Maxwell law</b>.</p>"
 },
 {
  "t": "Inside and outside the plates",
  "h": "<p>Take round plates with radius <math displaystyle=\"true\"><mrow><mi>R</mi></mrow></math> and go outwards from the middle:</p><div class=\"tb\"><table><thead><tr><th>Place</th><th>Magnetic field</th></tr></thead><tbody><tr><td>middle</td><td>0</td></tr><tr><td>inside, <math displaystyle=\"true\"><mrow><mi>r</mi><mo>&lt;</mo><mi>R</mi></mrow></math></td><td><math displaystyle=\"true\"><mrow><mi>B</mi><mo>=</mo><mfrac><mrow><msub><mi>μ</mi><mn>0</mn></msub><mi>i</mi><mspace width=\"0.17em\"></mspace><mi>r</mi></mrow><mrow><mn>2</mn><mi>π</mi><msup><mi>R</mi><mn>2</mn></msup></mrow></mfrac></mrow></math>, it grows</td></tr><tr><td>edge, <math displaystyle=\"true\"><mrow><mi>r</mi><mo>=</mo><mi>R</mi></mrow></math></td><td>largest</td></tr><tr><td>outside, <math displaystyle=\"true\"><mrow><mi>r</mi><mo>&gt;</mo><mi>R</mi></mrow></math></td><td><math displaystyle=\"true\"><mrow><mi>B</mi><mo>=</mo><mfrac><mrow><msub><mi>μ</mi><mn>0</mn></msub><mi>i</mi></mrow><mrow><mn>2</mn><mi>π</mi><mi>r</mi></mrow></mfrac></mrow></math>, it falls</td></tr></tbody></table></div><p>Outside it looks exactly like the field around a wire.</p>"
 },
 {
  "t": "Maxwell's four laws",
  "h": "<p>With the displacement current, four laws describe all of electricity and magnetism:</p><ol><li>Charges make electric fields (Gauss).</li><li>There are no single magnetic poles (Gauss).</li><li>A changing <b>magnetic</b> field makes an electric field (Faraday).</li><li>Currents and a changing <b>electric</b> field make a magnetic field (Ampere and Maxwell).</li></ol><p>Laws 3 and 4 help each other. That is how light can travel through empty space! 💡</p><p><b>In the lab:</b> in Strongest place, find two distances where the field is 5 µT.</p>"
 }
];
