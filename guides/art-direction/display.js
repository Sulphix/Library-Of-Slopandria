// Model the constraints on a fresh image without loading historical art assets.
(() => {
  const sources={
    "speccy": [
      "Sinclair Wiki · Spectrum video and attributes",
      "https://sinclair.wiki.zxnet.co.uk/wiki/Spectrum_Video_Modes"
    ],
    "com": [
      "Harvey Mudd College · C64 display modes",
      "https://www.cs.hmc.edu/courses/current.then/cs181ar/resources/commodore-64-guide/"
    ],
    "c64": [
      "Commodore · Programming graphics (PDF)",
      "https://www.commodore.ca/wp-content/uploads/2018/11/c64-programmers_reference_guide-03-programming_graphics.pdf#page=17"
    ],
    "ham": [
      "AmigaOS · Hold-and-modify display mode",
      "https://wiki.amigaos.net/wiki/Classic_Graphics_Primitives"
    ],
    "text": [
      "ETSI · Enhanced Teletext specification (PDF)",
      "https://www.etsi.org/deliver/etsi_en/300700_300799/300706/01.02.01_60/en_300706v010201p.pdf#page=73"
    ],
    "stripe": [
      "Microsoft · RGB subpixels on an LCD",
      "https://learn.microsoft.com/en-us/typography/cleartype/"
    ],
    "light": [
      "Raspberry Pi · Light and RGB matrices",
      "https://www.raspberrypi.com/news/make-art-with-leds-hackspace-16/"
    ],
    "ink": [
      "E Ink · Three-pigment displays",
      "https://www.eink.com/brand/detail/Spectra3000"
    ],
    "flip": [
      "Alfazeta · Magnetic flip discs",
      "https://flipdots.com/en/electromagnetic-flip-disc-technology-how-it-works/"
    ],
    "wall": [
      "Alfazeta · Flip-dot display walls",
      "https://flipdots.com/en/products-services/custom-made-flip-dot-wall/"
    ],
    "raw": [
      "Basler · Bayer filters and YUV encoding",
      "https://www.baslerweb.com/en/learning/yuv-color-coding/"
    ],
    "nearest": [
      "Basler · Nearest neighbor demosaicing",
      "https://docs.baslerweb.com/visualapplets/files/manuals/content/examples%20Nearest%20Neighbor.html"
    ],
    "missing": [
      "Basler · Interpolating color at the edges",
      "https://docs.baslerweb.com/knowledge/handling-missing-pixel-values-caused-by-debayering"
    ],
    "yuv": [
      "Microsoft · JPEG chroma subsampling",
      "https://learn.microsoft.com/en-us/windows/desktop/wic/jpeg-ycbcr-support"
    ]
  };
  const cells=`
    vec3 screenSample(vec2 p,float d){
      return soft(p*px,max(.0,log2(d)-.46));
    }
    vec3 nextColor(vec3 source,vec3 current,vec3 candidate){
      return distance(source,candidate)<distance(source,current)?candidate:current;
    }
    // A teaching palette close to common C64 display colors. The constraints
    // are the cell sizes and budgets, not the exact RGB measurements.
    vec3 c64Tone(vec3 c){
      const vec3 colors[16]=vec3[16](#101010,#f3f1e7,#913647,#72bbb7,
       #8d459b,#5a9c45,#323085,#d0cd70,#925424,#62411f,#c46c72,#434343,
       #727272,#a5da90,#7777c6,#acacac);
      vec3 best=colors[0];
      for(int i=1;i<16;i++)best=nextColor(c,best,colors[i]);
      return best;
    }
    vec3 cellSample(vec2 p,float d){return screenSample((floor(p/d)+.5)*d,d);}
    vec3 nibbleA(vec3 color){return floor(color*15.+.5)/15.;}
    vec3 hamStep(vec3 desired,vec3 previous){
      vec3 miss=abs(desired-previous);
      if(miss.r>=max(miss.b,miss.g))previous.r=desired.r;
      else if(miss.b>=miss.g)previous.b=desired.b;
      else previous.g=desired.g;
      return previous;
    }
  `;
  addArtStudies('Retro display limits',sources,[
    ['attribute-clash','ZX Spectrum attribute clash','speccy',
      'Eight-by-eight blocks share two colors and one brightness setting. A small red object can lose its own color when it crosses a cell already using both choices.',
      'Play the scene and watch the sail. Raise Pixel size to see square areas change color together at its edges.',
      'This shader chooses local ink and paper colors automatically. It illustrates the cell limit and cannot reproduce an artist’s deliberate attribute layout or the exact historical video signal.',
      'Restrict each eight-by-eight cell to a pair of colors with shared brightness. Keep the motion fixed. Inspect a moving detail as it crosses each cell boundary.',
      [['Pixel size',23,'Increase the visible size of each picture dot.'],['Ink balance',49,'Favor the darker or lighter member of the local pair.'],['Bright cells',48,'Let more cells use the brighter palette.']],
      `float d=1.+floor(5.*k.x);
       vec2 id=floor(q/(8.*d));
       vec3 low=vec3(2.),high=vec3(-1.),mean=vec3(0.);
       for(int i=0;i<4;i++){
         vec2 f=vec2(i<2?.25:.75,i%2==0?.25:.75);
         vec3 b=screenSample((id+f)*8.*d,4.*d);
         mean+=b*.25;
         if(lum(b)<lum(low))low=b;
         if(lum(b)>lum(high))high=b;
       }
       float bright=mix(.73,1.,step(.95-.9*k.z,lum(mean)));
       vec3 a=step(vec3(.58),low)*bright,b=step(vec3(.42),high)*bright;
       if(distance(a,b)<.01)a=vec3(0.);
       float t=lum(cellSample(q,d));
       return mix(a,b,step(lum(mean)+.39*(k.y-.5),t));`,
      'The original Spectrum display associates an ink and paper pair and a shared brightness flag with each eight-by-eight attribute cell. These two colors are selected from a cell’s light and dark regions here. The optional hardware flash is omitted.',
      'Pause at a sail edge. Set Pixel size high and count changes inside one square. Adjust Bright cells while watching whether the two members of each pair change together.',
      'Count distinct colors within every aligned eight-by-eight block. Confirm the pair uses a shared brightness class and test a small colored object crossing the block grid.'],
    ['c64-multicolor','C64 multicolor bitmap','com c64',
      'Wide picture dots trade horizontal detail for more colors in each block. One shared background and up to three local choices can describe a shaded shape in a small area.',
      'Look for double-width steps on the sail. Move the background control and inspect neighboring blocks for a shared dark color.',
      'The palette is a visual approximation. The local color picker uses a simple heuristic. This preview omits borders and special raster techniques.',
      'Give each four-by-eight multicolor cell a shared backdrop and three local colors. Maintain the two-to-one dot aspect. Inspect thin posts and broad planes side by side.',
      [['Dot scale',24,'Enlarge double-width dots.'],['Shared background',46,'Choose a common dark color for every block.'],['Highlight bias',42,'Change the source brightness used to select a color.']],
      `float d=1.+floor(5.*k.x);
       vec2 size=vec2(2.,1.)*d,cell=floor(q/(8.*d));
       vec3 b=screenSample((floor(q/size)+.5)*size,d)+.47*(k.z-.5);
       vec3 avg=screenSample((cell+.5)*8.*d,d*6.);
       vec3 pixel=k.y<.25?#101010:k.y<.5?#323085:k.y<.75?#62411f:#434343;
       pixel=nextColor(b,pixel,c64Tone(avg*.68));
       pixel=nextColor(b,pixel,c64Tone(avg));
       pixel=nextColor(b,pixel,c64Tone(avg*1.35+.073));
       return pixel;`,
      'The Commodore graphics manual describes the wider dots of multicolor display. Harvey Mudd’s guide gives the multicolor bitmap resolution and four-color budget per four-by-eight region. This exercise preserves that local budget at an adjustable canvas scale.',
      'Compare the edge of a thin tree with ZX Spectrum attribute clash. Match Dot scale and Pixel size and count how many dot columns can fit across a similarly wide cell.',
      'Check four columns by eight rows of wide dots. Confirm that at most three local colors join one shared background, and verify thin vertical detail at final size.'],
    ['hold-modify','Amiga hold and modify','ham',
      'A pixel can start from a palette color or change one channel of the preceding pixel. A sharp color boundary may need several neighboring dots to reach its target.',
      'Look just to the right of a pine and the red roof. Increase the number of dots between palette restarts and inspect the color trails.',
      'This encoder forces periodic palette entries so each fragment can reconstruct a short row. An optimized encoder can choose its own resets and avoid many of these trails.',
      'Reconstruct each scanline from direct palette entries and single-channel replacements. Stop color carry at a reset and verify every intervening pixel changes at most one channel.',
      [['Dot size',32,'Magnify the horizontal and vertical samples.'],['Run length',59,'Increase the number of samples between palette restarts.'],['Input color',71,'Increase saturation before choosing each replacement.']],
      `float d=1.+floor(7.*k.x),run=2.+floor(14.*k.y);
       vec2 p=floor(q/d);
       float start=floor(p.x/run)*run;
       vec3 b=vec3(0.);
       for(int j=0;j<16;j++){
         float x=start+float(j);if(x>p.x)break;
         vec3 wanted=nibbleA(richA(screenSample((vec2(x,p.y)+.5)*d,d),.2+1.75*k.z));
         if(j==0)b=nibbleA(c64Tone(wanted));
         else b=hamStep(wanted,b);
       }
       return b;`,
      'Amiga hold-and-modify mode combines a base palette with instructions to retain two components of a pixel and replace a third. The four-bit variant here chooses the largest channel error at each step. It uses a custom sixteen-color starting palette for comparison with the bitmap example.',
      'Set Dot size high. Compare a short Run length with a long one. Watch saturated boundaries, where a new target may require corrections to all three channels.',
      'Inspect a row numerically. Verify every non-palette step changes at most one four-bit channel. Compare color trails against the same source with more frequent direct palette entries.'],
    ['teletext-mosaic','Teletext mosaics','text',
      'A character cell can switch six small blocks on or off. Leaving a dark gap around each block makes the six-part construction visible.',
      'Look for pairs of blocks stacked three rows high. Reduce the gaps and compare the tower edges with the separated version.',
      'This is a graphic demonstration. A broadcast teletext page also uses control codes and row behavior that restrict where colors can change.',
      'Build mosaic characters from two columns and three rows of binary blocks. Preserve one foreground per character. Check both touching and separated versions at a small display size.',
      [['Block size',41,'Enlarge each of the six parts.'],['Gap',36,'Reveal the dark background around each block.'],['Switch threshold',45,'Turn off more of the dark samples.']],
      `float d=2.+floor(13.*k.x);
       vec2 p=q/d,cell=floor(p/vec2(2.,3.));
       vec3 center=screenSample((cell+.5)*vec2(2.,3.)*d,2.4*d);
       vec3 ink=step(vec3(.45),center);
       if(length(ink)<.5)ink=vec3(.0,.0,1.);
       float t=lum(cellSample(q,d));
       float gap=.5-max(abs(fract(p.x)-.5),abs(fract(p.y)-.5));
       float on=step(.16+.65*k.z,t)*step(.26*k.y,gap);
       return mix(#0a0e17,ink,on);`,
      'The ETSI teletext standard describes six graphic blocks per mosaic character. The contiguous mode lets adjoining blocks meet. The separated mode leaves background around each. The continuous Gap slider enlarges that difference for inspection.',
      'Pin with Gap at zero. Raise only Gap and compare the edge of the lighthouse. Increase Block size to see which six blocks share a color.',
      'Count six binary positions within each cell. Verify the gap changes coverage without changing the underlying bits and check shared foreground color within a character.']
  ],[
    ['attribute-clash','c64-multicolor','Two narrow colors or four wide ones?','Compare the steps across the sail and the color budget within one square region.'],
    ['c64-multicolor','hold-modify','Cell limits or color carry?','Look for patches changing as a unit and for color trails stretching to the right of a vertical edge.'],
    ['terminal','teletext-mosaic','Text characters or switchable blocks?','Inspect which small shapes can independently turn on in each cell.']
  ],cells);

  addArtStudies('Display surfaces',sources,[
    ['rgb-stripe','RGB stripe display','stripe',
      'A magnified pixel can resolve into separate vertical red, green and blue elements. At normal size the three contributions combine into the apparent color.',
      'Increase Pixel pitch on the white wall. Look for three colored stripes inside every cell and compare them with the repeated green sites in a Bayer mosaic.',
      'This shows a regular RGB stripe layout. Other panels use different arrangements. Your browser may resample the simulated stripes and create its own interference.',
      'Build a magnified RGB stripe display. Preserve the same color input to all three subpixels of each pixel. Verify the channel order and inspect white and saturated patches at native scale.',
      [['Pixel pitch',48,'Enlarge each three-part pixel.'],['Black gap',31,'Expose the mask between elements.'],['Diffusion',34,'Blend neighboring light toward the source color.']],
      `float d=3.*(1.+floor(5.*k.x));
       vec2 p=q/d,f=fract(p);
       float cell=floor(f.x*3.);
       vec3 dye=cell==0.?vec3(1.,0.,0.):cell==1.?vec3(0.,1.,0.):vec3(0.,0.,1.);
       vec3 b=cellSample(q,d);
       float margin=min(.5-abs(fract(f.x*3.)-.5),.5-abs(f.y-.5));
       float mask=step(.24*k.y,margin);
       return mix(1.38*dye*b*mask,b,k.z*.92);`,
      'Microsoft illustrates the vertical subpixel arrangement of an RGB stripe LCD in its ClearType documentation. This exercise examines the display structure itself. Diffusion is a visual aid for studying how the three elements combine.',
      'Use little Diffusion and a large Pixel pitch. Compare a bright white area with a saturated red one. Raise Diffusion without changing the order of the stripes.',
      'Inspect a white pixel, a pure red pixel and a neutral ramp. Check that the three elements of one cell sample the same source position and each contributes only its assigned channel.'],
    ['led-matrix','LED dot matrix','light',
      'Separate points of emitted light carry the picture. A dark gap between points is especially clear at close range. At a distance luminous discs can merge into one field.',
      'Look for the circles on the tower wall. Increase Diffuser glow and compare the dark spaces between neighboring points.',
      'The glow here is a local falloff. It omits the physical diffuser, optical viewing angle and electrical properties of an LED panel.',
      'Interpret the picture on an RGB dot matrix. Preserve a clear pitch and separate the amount of optical glow from the physical size of a light.',
      [['Light pitch',36,'Increase the distance between lights.'],['Lens radius',54,'Widen the bright center of each point.'],['Diffuser glow',49,'Light the area around the lens.']],
      `float d=3.+floor(17.*k.x);
       vec3 b=cellSample(q,d);
       float r=length(fract(q/d)-.5);
       float a=1.-smoothstep(.085+.301*k.y,.133+.294*k.y,r);
       float halo=exp(-r*r/(.009+.29*k.z));
       return #090f1a+b*(a+.77*k.z*halo);`,
      'Raspberry Pi’s guide distinguishes the individual RGB elements of a light from the grid that arranges many lights. This example treats each cell as one mixed-color lens and gives the bright center and surrounding falloff independent widths.',
      'Raise Light pitch and pin the picture with little glow. Increase Diffuser glow while keeping Lens radius fixed. Check when an internal gap closes.',
      'Inspect the grid unscaled and at the final viewing size. Verify light centers remain fixed as glow changes and the chosen silhouette stays readable.'],
    ['three-pigment','Three-pigment e-paper','ink',
      'A small set of reflected colors can separate an accent from a black-and-white image. Reserving red for a few objects gives them a clear role.',
      'Look for red on the roof and the sail stripe. Raise Red selectivity and compare which warm surfaces lose their accent.',
      'The illustration uses one red, white and black color per sample. It cannot reproduce pigment motion, lighting of a physical sheet or refresh behavior.',
      'Translate the scene to black, white and a single red pigment. Keep the primary accent recognizable. Check the per-pixel palette and verify which objects still read without the accent.',
      [['Pixel pitch',29,'Enlarge the addressable cells.'],['Black threshold',49,'Switch more neutral cells to the dark state.'],['Red selectivity',43,'Require more red separation before a cell uses the accent.']],
      `float d=1.+floor(7.*k.x);
       vec3 b=cellSample(q,d);
       float red=step(.035+.61*k.z,b.r-max(b.g,b.b));
       vec3 mono=mix(#222327,#edebe0,step(.18+.64*k.y,lum(b)));
       return mix(mono,#c83335,red);`,
      'E Ink describes Spectra 3000 as a family using black, white and a red or yellow pigment. This example chooses the red option. A simple color threshold assigns the accent first. A brightness threshold handles the remaining cells.',
      'Set Red selectivity high, pin the black-and-white result and slowly restore the accent. Check which detail earns red first.',
      'Count no more than three intended output colors at native scale. Inspect a black-and-white fallback and verify the accent is reserved for the selected features.'],
    ['flip-disc','Flip-disc sign','flip wall',
      'Each disc can expose a light face or a dark one. During a change the turning disc briefly presents a thin edge. Adjacent discs can reach the new picture at different times.',
      'Pause and scrub Change progress. Follow a row of dots near the moving boundary and look for the narrow edge-on discs.',
      'The study animates a synthetic update between two views. The delay pattern and rotation profile are illustrative. They cannot predict the timing of a real sign.',
      'Animate a two-face mechanical display between two still views. Turn only the discs that change state. Verify unchanged cells stay face-on through the transition.',
      [['Disc pitch',39,'Change the grid resolution.'],['Light threshold',47,'Choose which samples show the light face.'],['Change progress',54,'Scrub from the first view to a second viewpoint.']],
      `float d=5.+floor(15.*k.x);
       vec2 p=q/d,i=floor(p),f=fract(p)-.5;
       float t=.25+.53*k.y;
       float a=step(t,lum(cellSample(q,d)));
       vec3 next=textureLod(artOther,(i+.5)*d*px,max(.0,log2(d)-.46)).rgb;
       float b=step(t,lum(mix(12.92*next,1.055*pow(next,vec3(1./2.4))-.055,step(vec3(.0031308),next))));
       float turn=smoothstep(.0,.21,k.z-.59*(i.x+.5)*d*px.x-.17*hash(i));
       float angle=abs(a-b)*turn*3.14159265;
       float r=length(vec2(f.x/max(.07,abs(cos(angle))),f.y));
       float disc=1.-smoothstep(.393,.454,r);
       vec3 face=mix(#283334,#ffda51,mix(a,b,step(.5,turn)));
       return mix(#0b1118,face*(.75+.27*abs(cos(angle))),disc);`,
      'Alfazeta describes a two-sided disc actuated by magnetic control. Here two rendered camera positions establish the old and new states. Only differing bits receive a rotation. The progress control follows the change from left to right with a small deterministic stagger.',
      'Set Change progress to zero and pin. Advance it slowly to 100. Inspect one cell that changes and another that remains the same throughout.',
      'Verify every changing disc passes through an edge-on profile and flips color once. Confirm unchanged discs stay face-on and both endpoints match the intended source masks.']
  ],[
    ['rgb-stripe','led-matrix','Subpixel stripes or luminous dots?','Inspect a bright wall. Which display separates the colors within a single addressable cell?'],
    ['three-pigment','flip-disc','Pigment cells or rotating discs?','Look for the extra accent color, then scrub the change on the two-sided sign.']
  ],cells+'uniform sampler2D artOther;');
  styles.find(s=>s.id==='flip-disc').secondView=(values,time,view)=>({
    eye:0,plane:1,time,view:[view[0]+.42,...view.slice(1)]
  });

  sources.mhc=['Malvar, He & Cutler · Linear image demosaicing (PDF)','https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/Demosaicing_ICASSP04.pdf#page=1'];
  sources.ipol=['Getreuer · Malvar–He–Cutler filters and coefficients','https://www.ipol.im/pub/art/2011/g_mhcd/revisions/2011-08-14/g_mhcd.htm'];
  const sensor=`
    float rawA(vec2 p,float d,float lod){
      vec2 f=(p+.5)*d*px;
      vec3 b=textureLod(frame,vec2(f.x,1.-f.y),lod).rgb;
      vec2 k=mod(p,2.);
      return k.x!=k.y?b.g:k.x==0.?b.r:b.b;
    }
    vec3 outA(vec3 b){
      b=clamp(b,0.,1.);
      return mix(12.92*b,1.055*pow(b,vec3(1./2.4))-.055,step(vec3(.0031308),b));
    }
    vec2 siteA(vec2 u,float pitch){return floor(vec2(u.x,1.-u.y)*res/pitch);}
    vec3 mosaicA(vec2 p,float value){
      vec2 k=mod(p,2.);
      return value*(k.x!=k.y?vec3(0.,1.,0.):k.x==0.?vec3(1.,0.,0.):vec3(0.,0.,1.));
    }
    vec3 nearestA(vec2 p,float d,float lod){
      vec2 bits=mod(p,2.);
      vec2 origin=p-bits;
      float red=rawA(origin,d,lod),blue=rawA(origin+1.,d,lod);
      float green=rawA(bits.x==bits.y?origin+vec2(1.-bits.x,bits.y):p,d,lod);
      return vec3(red,green,blue);
    }
    vec3 interpolateA(vec2 p,float d,float lod,float gain){
      vec2 bits=mod(p,2.),dx=vec2(1.,0.),dy=vec2(0.,1.);
      float m=rawA(p,d,lod);
      float side=rawA(p-dx,d,lod)+rawA(p+dx,d,lod);
      float up=rawA(p-dy,d,lod)+rawA(p+dy,d,lod);
      float diagonal=rawA(p-dx-dy,d,lod)+rawA(p+dx-dy,d,lod)
                    +rawA(p-dx+dy,d,lod)+rawA(p+dx+dy,d,lod);
      float h2=rawA(p-2.*dx,d,lod)+rawA(p+2.*dx,d,lod);
      float v2=rawA(p-2.*dy,d,lod)+rawA(p+2.*dy,d,lod);
      if(bits.x==bits.y){
        float residual=m-.25*(h2+v2);
        float green=.25*(side+up)+.5*gain*residual;
        float other=.25*diagonal+.75*gain*residual;
        return bits.y==0.?vec3(m,green,other):vec3(other,green,m);
      }
      float h=.5*side+gain*(5.*m-h2+.5*v2-diagonal)*.125;
      float w=.5*up+gain*(5.*m-v2+.5*h2-diagonal)*.125;
      return bits.y==0.?vec3(h,m,w):vec3(w,m,h);
    }
  `;
  const cfa=['Sensor pitch',38,'Enlarge each simulated photosite.'];
  const pre=['Optical softness',35,'Smooth detail before color samples are taken.'];
  const blend=['Reconstructed view',100,'Compare the individual photosites with the filled-in image.'];
  addArtStudies('Color reconstruction',sources,[
    ['bayer','Bayer filter mosaic','raw mhc',
      'Each site measures a single color component. In the repeated two-by-two arrangement, two sites measure green and one each measures red and blue.',
      'Increase Sensor pitch and inspect the tower wall. Find the two green samples on opposite corners of a four-site square.',
      'The colors are a diagram of which component each site measures. A raw sample itself is a number. This exercise uses the rendered scene and omits the physical sensor response.',
      'Show a magnified RGGB sampling grid from the same view. Preserve each measured channel value. Verify every two-by-two tile has two diagonal green sites and one red and one blue.',
      [cfa,pre,['Site color',80,'Blend the individual measured intensities toward their filter colors.']],
      `float d=1.+floor(12.*k.x);
       vec2 p=siteA(uv,d);
       float a=rawA(p,d,4.2*k.y);
       return outA(mix(vec3(a),mosaicA(p,a),k.z));`,
      'Malvar, He and Cutler describe the Bayer arrangement and its unequal sampling of color components. This preview reads one linear RGB channel from the scene at each simulated site. Site color labels the filter direction for inspection.',
      'Lower Site color to see one intensity per site. Restore color and enlarge the grid. Compare the bright wall with a highly saturated roof.',
      'Test a uniform white field and separate red, green and blue fields. Confirm each block contains the intended channel pattern and only the corresponding sites receive signal.'],
    ['nearest-demosaic','Nearest-neighbor demosaicing','nearest missing',
      'A missing color can be copied from a nearby site that measured it. At a sharp boundary the borrowed sample may come from the opposite side and create a colored stair step.',
      'Zoom in on the roof against the sky. Lower Reconstructed view to see where the missing components came from.',
      'There can be several equally close samples. The choice of neighbor can change the direction of color errors. The approach is especially fragile around thin alternating detail.',
      'Reconstruct missing color from the nearest matching photosite. Preserve measured samples. Check a diagonal edge for misplaced color at the same sensor pitch.',
      [cfa,pre,blend],
      `float d=1.+floor(12.*k.x),lod=4.2*k.y;
       vec2 p=siteA(uv,d);
       return outA(mix(mosaicA(p,rawA(p,d,lod)),nearestA(p,d,lod),k.z));`,
      'Basler describes nearest-neighbor reconstruction as the simplest way to fill missing components in a Bayer sample. This implementation uses the closest sites within a two-by-two group, resolving ties within that group. Edge sites use clamped source coordinates.',
      'Pin with Reconstructed view low. Move it to 100 and inspect the same red edge. Raise Optical softness and compare the trade in color artifacts and detail.',
      'Use a uniform patch and a high-contrast diagonal. Verify the uniform color reconstructs and every directly measured value is retained at its original site.'],
    ['bilinear-demosaic','Bilinear demosaicing','ipol mhc missing',
      'Averaging several matching neighbors can soften block-shaped color jumps. At red and blue sites, the four green neighbors surrounding the center contribute equally.',
      'Compare a thin railing and a roof edge with nearest-neighbor reconstruction. Watch for smaller color steps but softer detail.',
      'Independent channel averages can introduce colored fringes and alternating zipper artifacts along an edge. A filter that respects edge structure can do better.',
      'Fill the missing Bayer components with symmetric bilinear averages. Preserve measured values and verify the axial and diagonal neighbor sets separately.',
      [cfa,pre,blend],
      `float d=1.+floor(12.*k.x),lod=4.2*k.y;
       vec2 p=siteA(uv,d);
       return outA(mix(mosaicA(p,rawA(p,d,lod)),interpolateA(p,d,lod,0.),k.z));`,
      'Getreuer describes the bilinear baseline. At a red site the four axial neighbors estimate green and the four diagonal neighbors estimate blue. At green sites the two missing components are estimated from horizontal or vertical pairs according to the row.',
      'Hold Sensor pitch and Optical softness fixed. Compare nearest and bilinear versions. Investigate both sides of the dark rail against the light sky.',
      'Use known values in a three-by-three neighborhood. Verify the center measurement is untouched and missing components match the correct axial, diagonal or two-site means.'],
    ['malvar','Malvar–He–Cutler demosaicing','mhc ipol',
      'Change in a channel you actually measured can help correct its neighbors. The filter adds local detail from one channel to another to reduce color smearing across edges.',
      'Reduce Correction to zero, then restore it to 60 percent. Compare the sharpness and fringe colors around the tower rail.',
      'Cross-channel detail is only a prediction. A boundary visible in just one color can produce halos or clipping. Actual cameras may use different corrections and edge handling.',
      'Implement the five-by-five Malvar–He–Cutler filters on linear Bayer samples. Preserve the measured channel. Compare against bilinear interpolation on thin edges and a uniform target.',
      [cfa,pre,['Correction',60,'Zero gives bilinear interpolation. At 60 percent use the published correction weights.']],
      `float d=1.+floor(12.*k.x);
       return outA(interpolateA(siteA(uv,d),d,k.y*4.2,k.z/.6));`,
      'The published five-by-five filters correct the bilinear estimates using local differences from measured channels. This implementation follows the coefficients shown by Getreuer in IPOL. The Correction slider scales those terms together and the result is clamped for display.',
      'At the same pitch, compare Correction at zero with the bilinear study. Restore 60 percent to test the published coefficients. Increase further and inspect the edge for overshoot.',
      'Compare independent reference values for red, blue and both green site orientations. Verify zero correction gives the bilinear result and a constant field remains constant.']
  ],[
    ['autochrome','bayer','Random filters or a repeating array?','Inspect a bright wall and compare the distribution of filter colors. The Autochrome preview illustrates a viewable transparency and the Bayer study shows raw samples.'],
    ['nearest-demosaic','bilinear-demosaic','Copy or average a missing color?','Inspect the staircase at the same slanted roof edge.'],
    ['bilinear-demosaic','malvar','Which colors share detail?','Compare the thin fence against the sky at matched sensor pitch. Check for colored fringes and edge halos.']
  ],sensor);

  const subsampling=cells+`
    float lumaA(vec3 b){return dot(b,vec3(.299,.587,.114));}
    vec3 subA(vec2 q,float d,vec2 span,float boost,float mono){
      vec2 ij=floor(q/d),origin=floor(ij/span)*span;
      vec3 center=cellSample(q,d),sum=vec3(0.);
      for(int y=0;y<2;y++)for(int x=0;x<2;x++){
        if(float(x)>=span.x||float(y)>=span.y)continue;
        sum+=screenSample((origin+vec2(float(x),float(y))+.5)*d,d);
      }
      vec3 b=sum/(span.x*span.y);
      return vec3(mix(lumaA(center),.5,mono))+boost*(b-lumaA(b));
    }
  `;
  const subControl=()=>[
    ['Sample size',45,'Enlarge each sample of brightness.'],
    ['Chroma gain',50,'At 50 percent retain the reconstructed color difference.'],
    ['Chroma inspection',12,'Replace the brightness pattern with a uniform middle gray.']
  ];
  addArtStudies('Chroma sampling',sources,[
    ['chroma-444','4:4:4 color','yuv raw',
      'Every location has its own brightness and both color differences. A narrow color stripe can change as quickly as a light or dark edge.',
      'Inspect the color edge of the lighthouse stripe. Increase Chroma inspection to hide the original brightness structure.',
      'The label describes the spatial sampling pattern. Bit depth, compression and color conversion can still reduce image quality.',
      'Preserve both color differences at full picture resolution. Keep brightness samples aligned and verify that a narrow saturated edge retains its width.',
      subControl(),
      `return subA(q,1.+floor(12.*k.x),vec2(1.,1.),2.*k.y,k.z);`,
      'Microsoft’s JPEG component guide distinguishes horizontal and vertical chroma downsampling. Here 4:4:4 is the full-resolution reference. The shader uses an illustrative luma formula and shows the remaining color differences around gray.',
      'Set Chroma inspection to zero and Chroma gain to 50. Pin the full color view before comparing the same Sample size in 4:2:2.',
      'Inspect a saturated one-pixel vertical stripe and a horizontal stripe. Verify the color plane matches the brightness plane in both dimensions.'],
    ['chroma-422','4:2:2 color','yuv raw',
      'Two side-by-side samples keep separate brightness values but share color information. Upright color boundaries can soften while horizontal ones stay better defined.',
      'Compare the upright side of the sail stripe and its top edge. Raise Chroma inspection to see pairs of adjacent samples.',
      'The preview averages pairs and repeats the shared color. A production decoder may filter or position samples differently, so the exact fringe depends on the pipeline.',
      'Halve horizontal color resolution while keeping full luma and vertical color resolution. Test narrow vertical and horizontal colored marks independently.',
      subControl(),
      `return subA(q,1.+floor(12.*k.x),vec2(2.,1.),2.*k.y,k.z);`,
      'Microsoft lists a horizontal factor of two and a vertical factor of one for 4:2:2. The shader averages the color residual within each pair and combines it with each original brightness sample. A large sample size reveals the pairing.',
      'Use full Chroma inspection in the 4:4:4 and 4:2:2 looks. Compare the width of a color step at the upright side of the tower.',
      'Feed alternating colored columns and rows at matched luma. Verify columns share chroma in pairs while rows remain independently sampled.'],
    ['chroma-420','4:2:0 color','yuv raw',
      'A two-by-two group keeps four brightness samples but shares a single pair of color differences. Small red and blue details can lose definition in both directions.',
      'Set Chroma inspection high. Look for square groups at both the top and the sides of the red roof.',
      'A two-by-two box is one simple reconstruction. Real pipelines can use other filters and sample positions. This fraction describes sampling, not the final file size.',
      'Reduce chroma by two in each axis while preserving all brightness samples. Inspect small saturated graphics and compare color edges with the full-resolution reference.',
      subControl(),
      `return subA(q,1.+floor(12.*k.x),vec2(2.,2.),2.*k.y,k.z);`,
      'The 4:2:0 pattern halves both chroma dimensions relative to luma. Here a centered box average supplies the shared color. Replacing the brightness signal with neutral gray isolates the chroma information from the remaining detail.',
      'Compare with 4:2:2 at the same Sample size. Raise Chroma inspection and inspect a horizontal color boundary. Lower it again to see what the retained brightness can conceal.',
      'Verify each chroma plane has half the width and height of luma. Test both rows and columns with equal-luma colored stripes and inspect the result at final size.']
  ],[
    ['chroma-444','chroma-422','Full width or shared color pairs?','Check the vertical edges of the roof and the lamp room. Compare with the horizontal color stripe.'],
    ['chroma-422','chroma-420','Pairs or two-by-two groups?','Increase Chroma inspection and compare the vertical height of each block of color.']
  ],subsampling);
})();
