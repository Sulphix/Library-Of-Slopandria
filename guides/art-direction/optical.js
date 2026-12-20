// Companion frames are real camera renders from the island in scene.js.
// There is no horizontal resampling shortcut for disocclusions. Each eye
// has a shifted perspective projection and its own depth buffer.
(() => {
  const sources={
    "lib": [
      "Library of Congress · The stereograph collection",
      "https://data.labs.loc.gov/stereographs/README.html"
    ],
    "st": [
      "Three.js · Stereo camera pair",
      "https://threejs.org/docs/pages/StereoCamera.html"
    ],
    "off": [
      "Three.js · Off-axis projection and zero parallax",
      "https://threejs.org/docs/pages/AnaglyphEffect.html"
    ],
    "formats": [
      "Blender · Stereo camera and display formats",
      "https://docs.blender.org/manual/en/3.0/render/output/properties/stereoscopy/usage.html"
    ],
    "nik": [
      "Nikon · Multiple-exposure overlay modes",
      "https://onlinemanual.nikonimglib.com/d850/en/18_menu_guide_03_24.html"
    ],
    "ex": [
      "Nikon · In-camera multiple-exposure studies",
      "https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/multiple-exposures-creative-in-camera-techniques"
    ],
    "blend": [
      "Adobe · Pixel comparisons and blend modes",
      "https://helpx.adobe.com/photoshop/desktop/repair-retouch/adjust-light-tone/blending-mode-descriptions.html"
    ]
  };
  const imagePair=`
    uniform sampler2D artOther;
    vec3 screenA(vec3 a){
      return mix(12.92*a,1.055*pow(max(a,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),a));
    }
    vec3 companionA(vec2 u){return screenA(textureLod(artOther,u,0.).rgb);}
  `;
  const stereoFields=(separation,plane,last)=>[
    ['Eye spacing',separation,'Move the two parallel cameras apart. Zero gives identical views.'],
    ['Convergence distance',plane,'Choose the depth that aligns in both pictures.'],last
  ];
  const start=styles.length;
  addArtStudies('Stereo pictures',sources,[
    ['stereograph','Stereograph pair','lib st formats',
      'The two pictures show one instant from slightly different positions. A near edge shifts relative to the background, and each camera can reveal a different sliver behind it.',
      'Compare a lighthouse edge against a cloud in the left and right panels. Increase the spacing and look at the gap beside a pine.',
      'A flat pair lets you inspect the differences. Perceiving a single picture in relief requires suitable viewing equipment. The crop can remove useful reference points.',
      'Render a matched stereo pair from parallel cameras with shifted projections. Keep the two captures simultaneous. Verify an object at the selected depth aligns and nearer edges reveal different backgrounds.',
      stereoFields(67,36,['Card crop',48,'Enlarge the two pictures equally within the card.']),
      `float eye=step(.5,uv.x);
       vec2 p=uv-vec2(.26+.48*eye,.5);
       float h=.228+.116*k.z;
       vec2 sampleUV=p/(2.*h)+.5;
       vec3 view=mix(src(sampleUV),companionA(sampleUV),eye);
       vec2 frameSize=vec2(.225,h);
       float margin=max(abs(p.x)-frameSize.x,abs(p.y)-frameSize.y);
       vec3 stock=#f1e2bf+fiberA(q)*.058;
       stock=mix(stock,#653b2a,1.-smoothstep(.0,.002,abs(margin-.007)));
       return mix(view,stock,smoothstep(-.001,.001,margin));`,
      'Library of Congress holdings include paired photographs mounted on cards. The coast uses two real renders of the same instant. The camera axes stay parallel and their projected fields shift to align one plane. The panels share the same crop and keep the original proportions.',
      'Reduce Card crop if you need to see the outer edges. Set Eye spacing to zero and compare the two views, then increase that control alone.',
      'Inspect both panels at equal scale. Check matched timing, horizontal displacement with depth and no unexplained vertical shift of the same landmark.'],
    ['anaglyph','Red–cyan anaglyph','off formats',
      'One view supplies red while the other supplies green and blue. An edge that moves between views acquires colored fringes. At the alignment depth the outlines coincide.',
      'Lower Original color to zero and follow the colored fringes. Adjust Convergence distance until one edge on the tower turns neutral.',
      'Separating the two views for stereo viewing requires compatible filters. The simple channel split can lose color and show ghosting. The fringing is useful for inspection without glasses.',
      'Render a red–cyan anaglyph from two synchronized views. Keep vertical alignment fixed. Inspect color fringes in grayscale and verify the chosen plane has zero displacement.',
      stereoFields(47,33,['Original color',14,'Restore more of each source color before channel separation.']),
      `vec3 a=richA(c,k.z),b=richA(companionA(uv),k.z);
       return vec3(a.r,b.g,b.b);`,
      'Blender describes the red–cyan anaglyph as a stereo presentation format. Three.js explains off-axis alignment. This illustration uses a direct red-versus-cyan split with optional source saturation. Its controls are illustrative and do not calibrate a viewing device.',
      'Set Original color and Eye spacing to zero. Verify a neutral image. Increase spacing, then change Convergence distance until the tower aligns.',
      'Test identical monochrome views first. The composite should be neutral. Verify the left image contributes red, the right image contributes green and blue, and the intended subject aligns.'],
    ['parallax-plane','Zero-parallax plane','off formats blend',
      'One depth aligns in both views. Subtracting them makes matching regions dark and highlights details with a remaining shift.',
      'Set the plane on the tower and examine the residuals in front and behind it. A flat patch of water can stay dark even when it shifts.',
      'Image difference also depends on texture and visibility. Dark areas alone cannot locate a surface in depth. A uniform sky gives little evidence either way.',
      'Use a difference view to place the stereo alignment plane. Preserve synchronized movement and check a textured near, middle and distant landmark separately.',
      stereoFields(63,35,['Residual gain',52,'Brighten small differences between the eyes.']),
      `vec3 other=companionA(uv);
       float e=length(other-c)*(.6+7.5*k.z);
       return mix(#0e162a,#ffb951,clamp(e,0.,1.))+.09*c;`,
      'Three.js describes zero parallax at the virtual screen plane. This diagnostic uses absolute color differences to compare left and right views, then amplifies them for inspection. Vanishing contrast on the difference image is useful when the selected landmark contains enough texture.',
      'Set Eye spacing to zero and watch the bright residuals disappear. Restore the spacing, then move Convergence distance past the tower.',
      'Choose a known textured target on the alignment plane. Check corresponding features in the two source views as well as the difference image. Confirm disparities on either side of the plane have opposite signs.'],
    ['stereo-interlace','Column-interleaved stereo','formats st',
      'Neighboring vertical strips belong to alternate views. Each camera contributes only part of the image width, so fine vertical detail can break into a visible comb.',
      'Increase Strip width until you can track the two views along the roof. Reduce Eye spacing to align them.',
      'Wide strips explain the packing method. A real interleaved display needs its own precise pixel geometry and viewing arrangement. An ordinary screen shows the combined pattern.',
      'Pack synchronized stereo images into alternating columns. Keep the first view on a known column parity. Inspect the exported image at native resolution for sample order and scaling.',
      stereoFields(78,61,['Strip width',47,'Use one source pixel at zero, then enlarge the strips for inspection.']),
      `float width=1.+floor(25.*k.z);
       return mix(c,companionA(uv),mod(floor(q.x/width),2.));`,
      'Blender distinguishes row, column and checkerboard interleaving. This study assigns alternating vertical strips to each real camera render. At the narrowest setting each strip is one source pixel. Browser scaling can blend the strips before they reach the display.',
      'Choose a high Eye spacing and widen the strips. Compare an upright edge and a horizontal edge. Export at the narrowest setting to inspect individual columns.',
      'Inspect the packed pixels at native resolution. Compare alternate columns with the corresponding camera renders. Include an identical-input case to detect an unwanted resampling offset.']
  ],[
    ['stereograph','anaglyph','Two pictures or two color channels?','Find an edge that occupies different positions in the two photographs and look at its color split in the combined picture.'],
    ['anaglyph','parallax-plane','Colored offset or difference image?','Move the shared view. Look for an aligned edge that loses both its colored fringe and its bright difference signal.'],
    ['anaglyph','stereo-interlace','Channels or columns?','Set Original color low in the first style. In the second, widen the alternating strips and compare color fidelity.']
  ],imagePair);
  const stereo=(v,time,view)=>({eye:-.0044*v[0],plane:(7.5+.22*v[1])/view[2],time,view});
  for(const s of styles.slice(start))s.secondView=stereo;

  const exposureFields=(angle,last)=>[
    ['Time gap',43,'Advance the second scene by up to six seconds.'],
    ['Second orbit',angle,'At 50 percent both cameras share their view.'],last
  ];
  const exposures=styles.length;
  addArtStudies('Multiple exposures',sources,[
    ['average-exposure','Averaged exposures','nik ex',
      'Two moments contribute to the same picture. A stationary subject can stay solid while a moving edge appears in two places at reduced strength.',
      'Center Second orbit at 50 and look at the sail and the gulls. Change Time gap while the scene is paused.',
      'The two samples can look like a pair of solid ghosts. A continuously open shutter would also collect the movement between them.',
      'Average two captures with matching exposure. Keep the camera fixed before testing a second angle. Verify that stationary edges stay sharp and moving features separate.',
      exposureFields(68,['Second weight',50,'Balance both views at 50 percent or favor one capture.']),
      `vec3 a=textureLod(frame,uv,0.).rgb,b=textureLod(artOther,uv,0.).rgb;
       return screenA(mix(a,b,k.z));`,
      'Nikon describes an average mode that compensates for the number of exposures. These two source renders are mixed in linear RGB before display conversion. A 50 percent weight gives an equal contribution from each moment.',
      'Set Second orbit to 50 and Time gap to zero. Change Second weight and check the fixed tower, then increase Time gap to reveal the moving boat.',
      'Verify identical captures return the original color. With two different moments at equal weight, check the linear average of a sample and confirm the background remains aligned.'],
    ['add-exposure','Additive exposures','nik ex',
      'Light from both captures accumulates. Areas bright in both can turn white before the separate outlines of darker subjects disappear.',
      'Watch the clouds as you increase Capture gain. Check where two bright exposures overlap near the tower.',
      'Addition can lose highlight detail when the output clips. The preview sums bounded render values and does not model a camera sensor or film response.',
      'Add two exposures in linear color. Preserve a matching baseline view. Reduce gain as needed and verify the combined highlights retain the required detail.',
      exposureFields(68,['Capture gain',76,'Scale each contribution before summing the two.']),
      `vec3 a=textureLod(frame,uv,0.).rgb,b=textureLod(artOther,uv,0.).rgb;
       return screenA((a+b)*(.18+.82*k.z));`,
      'Nikon distinguishes direct addition from averaging. The demonstration scales both captures by the same gain and then adds them. At full gain two identical positive values double before the screen clamps the result.',
      'Use a Time gap of zero and a Second orbit of 50. Compare full Capture gain with the same view in Averaged exposures. Inspect the pale wall and clouds.',
      'Use two equal midgray inputs to test addition before clipping. Check the brightest overlap for clipped channels and compare against an equal-weight average.'],
    ['lighten-exposure','Lighten overlay','nik blend',
      'Selecting the brighter of two pixels lets a pale moving subject appear against a darker field more than once. Two dark marks can disappear into a brighter background.',
      'Look for the bright sail against the water and pale roof edges crossing a darker slope. Compare with Darken overlay.',
      'A whole-pixel brightness comparison can switch abruptly between colors of similar brightness. Software that compares each channel separately can produce different colors.',
      'Overlay two captures by selecting the brighter whole pixel. Preserve the original hue of each selected pixel. Check a pale feature over a dark background at both positions.',
      exposureFields(70,['Second exposure',50,'Raise the second sample relative to the first. Center gives equal gain.']),
      `vec3 a=textureLod(frame,uv,0.).rgb,b=textureLod(artOther,uv,0.).rgb*exp2(4.*k.z-2.);
       return screenA(lum(a)>=lum(b)?a:b);`,
      'Nikon’s Lighten overlay favors brighter pixels. This illustration compares linear luminance and keeps one whole sample. Adobe’s Lighten blend mode can compare the channels independently. Asking which comparison to use removes that ambiguity.',
      'Set Second orbit to 50. Pin the second exposure at equal gain, then raise its contribution slightly. Follow the moving white areas of the sail.',
      'Verify the output equals the complete brighter sample at several points. Test a red and green pair where channel-wise maximum would create a third color.'],
    ['darken-exposure','Darken overlay','nik blend',
      'Selecting the darker sample at each location preserves repeated silhouettes on a light field. A pale moving subject may disappear over darker water.',
      'Look for two positions of the dark rail and the trees against the sky. Compare what happens to the white sail.',
      'Light details disappear where a dark sample replaces them. Closely matched colors can switch suddenly as the comparison changes.',
      'Overlay the darker whole pixel from two captures. Preserve the selected sample’s color. Test a dark silhouette against light sky and a pale detail against dark water.',
      exposureFields(70,['Second exposure',50,'Adjust the brightness of the second capture. Center gives equal gain.']),
      `vec3 a=textureLod(frame,uv,0.).rgb,b=textureLod(artOther,uv,0.).rgb*exp2(4.*k.z-2.);
       return screenA(lum(a)<=lum(b)?a:b);`,
      'The Darken setting on a multiple exposure favors the darker samples. This version chooses by luminance across the entire pixel. Independent channel minima can produce a different result, especially where saturated colors cross.',
      'Compare with Lighten overlay at the same Time gap and Second orbit. Reduce Second exposure until one capture dominates.',
      'Use contrasting marks on pale and dark backgrounds. Confirm only one complete sample survives at each location and check near-equal colors for unstable switching.'],
    ['difference-overlay','Difference overlay','blend',
      'A matching background cancels to black. The places where two moments disagree become bright, making small motion and camera misalignment easy to find.',
      'Set Second orbit to 50 and leave a Time gap. Look for the birds, the sail and the waves. Move the second view slightly and watch stationary edges return.',
      'Dark output can mean a static area or two similar colors. This comparison does not infer a direction of motion and cannot separate a lighting change from a moving subject.',
      'Show absolute color differences between two captures. Preserve both originals. Confirm identical input gives black and separate camera motion from subject motion.',
      exposureFields(50,['Difference gain',64,'Amplify changes after subtraction.']),
      `return abs(c-companionA(uv))*(.36+3.1*k.z);`,
      'Adobe describes Difference as subtraction with the brighter value first in each channel. These two renders compare display-encoded RGB and apply optional gain. The same geometry is recomputed at both instants, so moving objects can leave paired marks.',
      'Pause. Set Time gap to zero and Second orbit to 50 to obtain black. Increase Time gap alone, then change Second orbit one step.',
      'Start with identical captures and verify zero output. Move one marked object, inspect both its previous and new position, then verify a small camera shift lights up static boundaries.']
  ],[
    ['average-exposure','add-exposure','Average light or add it?','Hold both cameras in the same position and inspect the cloud highlights.'],
    ['lighten-exposure','darken-exposure','Which silhouette survives?','Compare a dark pine against the sky and a pale sail against the sea at the same two angles.'],
    ['average-exposure','difference-overlay','Blend motion or isolate change?','Match the second views at 50 percent in each study. Inspect the still tower and the boat in motion.']
  ],imagePair);
  const moment=(v,time,view)=>({
    eye:0,plane:1,time:(time+v[0]*.06)%12,
    view:[view[0]+(v[1]-50)*.009,...view.slice(1)]
  });
  for(const s of styles.slice(exposures))s.secondView=moment;
})();
