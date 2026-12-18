// Screen-space studies of print and illustration. Inks are display colors,
// not physical pigment simulations or prepress separations.
(() => {
  const sources = {
    wood: ['The Met · Woodcut', 'https://www.metmuseum.org/perspectives/materials-and-techniques-printmaking-woodcut'],
    lino: ['MoMA · Linoleum cut', 'https://www.moma.org/collection/terms/linoleum-cut'],
    white: ['University of Maryland · Thomas Bewick', 'https://lib.guides.umd.edu/bewick/Biography'],
    chiar: ['National Gallery of Art · Chiaroscuro woodcut', 'https://www.nga.gov/exhibitions/chiaroscuro-woodcut-renaissance-italy'],
    uki: ['The Met · Ukiyo-e woodblocks', 'https://www.metmuseum.org/essays/woodblock-prints-in-the-ukiyo-e-style'],
    bok: ['Getty · Bokashi', 'https://www.getty.edu/vow/AATFullDisplay?find=sign&logic=AND&note=&subjectid=300417526'],
    blue: ['Columbia JAANUS · Aizuri', 'https://projects.mcah.columbia.edu/jaanus/record/aizuri'],
    eng: ['The Met · Engraving', 'https://www.metmuseum.org/essays/the-printed-image-in-the-west-engraving'],
    etch: ['The Met · Etching', 'https://www.metmuseum.org/perspectives/materials-and-techniques-printmaking-etching'],
    dry: ['MoMA · Drypoint', 'https://www.moma.org/collection/terms/drypoint'],
    mezzo: ['The Met · Mezzotint', 'https://www.metmuseum.org/essays/the-printed-image-in-the-west-mezzotint'],
    aqua: ['The Met · Aquatint', 'https://www.metmuseum.org/essays/the-printed-image-in-the-west-aquatint'],
    lith: ['The Met · Lithograph', 'https://www.metmuseum.org/perspectives/materials-and-techniques-printmaking-lithograph'],
    yale: ['Yale · The Printed Picture glossary', 'https://printedpicture.artgallery.yale.edu/glossary'],
    daub: ['Florida · Color stipple engraving', 'https://www.library.ufl.edu/spec/rarebook/botany/periodicals.htm'],
    halo: ['Clip Studio Tips · Manga backgrounds', 'https://tips.clip-studio.com/en-us/articles/7164'],
    screen: ['MoMA · Screenprint', 'https://www.moma.org/collection/terms/screenprint'],
    pochoir: ['Cornell · Pochoir', 'https://exhibits.library.cornell.edu/vintage-vision/about/the-pochoir-process'],
    riso: ['Williams College · Risograph', 'https://libguides.williams.edu/risoinfo'],
    split: ['Wayne State · Split fountain', 'https://digitalcommons.wayne.edu/mapc2014/printcity/sept25/5/'],
    duo: ['Adobe · Duotones', 'https://helpx.adobe.com/photoshop/desktop/adjust-color/color-effects-techniques/duotones-in-photoshop.html'],
    half: ['Adobe · Halftone frequency', 'https://helpx.adobe.com/indesign/desktop/print/ink-and-color-management/specify-halftone-frequency-and-resolution.html'],
    zine: ['Shoreline · Zine production', 'https://library.shoreline.edu/zines/mainstream'],
    op: ['MoMA · Op art', 'https://www.moma.org/collection/terms/op-art'],
    moire: ['Stony Brook · Moiré patterns', 'https://news.stonybrook.edu/alumni/stony-brook-researchers-explore-moire-patterns-beyond-2d-materials/'],
    clear: ['Comics Forum · Comics vocabulary', 'https://comicsforum.org/wp-content/uploads/2013/07/list-of-terms-for-comics-studies-andrei-molotiu.pdf#page=2'],
    spot: ['CUNY City Tech · Inking and panels', 'https://openlab.citytech.cuny.edu/comd3513-sp22/files/2022/02/WK2-Inking-Panels_small.pdf#page=12'],
    hatch: ['Delaware · Cross-hatching', 'https://www1.udel.edu/artfoundations/drawing/crosshatch.html'],
    tone: ['Clip Studio · Screentones', 'https://help.clip-studio.com/en-us/manual_en/540_comic/Screentones.htm'],
    line: ['Clip Studio · Speed and focus lines', 'https://help.clip-studio.com/en-us/manual_en/540_comic/Speed_lines_and_Focus_lines.htm'],
    pop: ['National Gallery of Art · Ben Day dots', 'https://www.nga.gov/sites/default/files/2025-09/an_eye_for_art_opt.pdf#page=163'],
    wpa: ['Library of Congress · Travel posters', 'https://www.loc.gov/collections/works-progress-administration-posters/articles-and-essays/collection-highlights/travel-and-tourism/'],
    wpas: ['Library of Congress · WPA silkscreen', 'https://www.loc.gov/pictures/collection/wpapos/background.html'],
    deco: ['V&A · Sunray motif', 'https://www.vam.ac.uk/articles/art-deco-clarice-cliff'],
    psych: ['V&A · A short history of the poster', 'https://www.vam.ac.uk/articles/a-short-history-of-the-poster'],
    obj: ['Cooper Hewitt · Object poster', 'https://www.cooperhewitt.org/2013/05/16/seduced-by-an-object-poster/'],
    sil: ['National Portrait Gallery · Silhouettes', 'https://npg.si.edu/exhibition/black-out-silhouettes-then-and-now'],
    cut: ['MoMA · The Cut-Outs', 'https://www.moma.org/interactives/exhibitions/2014/matisse/the-cut-outs.html'],
    con: ['Smithsonian · Constructivist design', 'https://blog.library.si.edu/blog/2015/10/14/for-the-voice/'],
  };

  // Expand palette swatches once when registering each study.
  function family(name, rows) {
    for (const row of rows) {
      row[8] = 'vec2 q=uv*res; float v=lum(c);\n' + row[8].replace(/#[\da-f]{6}/gi, hex =>
        'vec3(' + hex.slice(1).match(/../g).map(s => (parseInt(s,16)/255).toFixed(4)).join(',') + ')');
    }
    addStyles(name, sources, rows);
  }
  addGLSL('print', `
    float prSat(float x) { return clamp(x,0.,1.); }
    float prStep(float x) { return smoothstep(-.012,.012,x); }
    vec2 prTurn(vec2 p,float a) {
      vec2 d=vec2(cos(a),sin(a));
      return vec2(dot(p,d),dot(p,vec2(-d.y,d.x)));
    }
    // Screen period in pixels. Ramp the last pixel to reduce shimmer.
    float prLine(float x,float period,float ink) {
      float d=abs(fract(x/period)-.5);
      return smoothstep(-.48,.48,(prSat(ink)*.5-d)*period)*smoothstep(0.,.09,ink);
    }
    float prDots(vec2 p,float period,float ink) {
      float d=length(fract(p/period)-.5);
      float r=sqrt(prSat(ink)*.31831)+.145*smoothstep(.72,1.,ink);
      return smoothstep(-.5,.5,(r-d)*period)*smoothstep(0.,.05,ink);
    }
    float prNoise(vec2 p) { return hash(floor(p))-.5; }
    float prInk(vec2 u,float w) { return smoothstep(.08,.72,edge(u,.65+2.7*w)); }
    float prRed(vec3 a) { return smoothstep(.04,.22,a.r-max(a.g,a.b)); }
    float prBands(float value,float n) { return floor(prSat(value)*n+.5)/n; }
    float prFar(vec2 u) { return smoothstep(23.,25.,depthAt(u)); }
  `);

  family('Blocks & plates', [
    ['woodcut','Woodcut','wood',
      'Pale cuts run through solid ink. Carving removes the parts of a block that would otherwise print, so even thin slivers of light feel deliberate.',
      'Trace the broken streaks across the cliff.',
      'At wide spacing the grain can look larger than the trees.',
      'Carve pale, irregular streaks through a dark woodcut. Keep the cliff silhouette intact and check that its lit planes read from across the room.',
      [['Cut spacing',39,'Space the pale grooves farther apart.'],['Ink coverage',55,'Leave more of the dark block intact.'],['Splinters',62,'Break the grooves into uneven streaks.']],
      `vec2 p=prTurn(q,.26);
       float n=noise(p*vec2(.036,.4));
       float h=v+.27-k.y*.55+k.z*(n-.5)*.8;
       float cuts=prLine(p.y+3.*noise(p*.016),3.+10.*k.x,1.35*h-.18);
       return mix(#191f1b,#fff1ce,cuts*(1.-.85*prInk(uv,.44))); `],
    ['linocut','Linocut','lino',
      'Bold shapes meet cleanly. A linoleum block can print broad, flat areas, so a few sweeping unprinted gouges can describe a whole slope.',
      'Look for curved slashes inside the dark coast.',
      'A broad cut may eat through the railings.',
      'Use flat teal linocut shapes and leave curved cuts in the shadows. Preserve the roof outline and check the railings at thumbnail size.',
      [['Gouge size',46,'Spread out the curved cuts.'],['Carve away',52,'Expose a larger patch of cream paper.'],['Accent ink',86,'Bring red details onto a second block.']],
      `vec2 p=prTurn(q,-.76);
       float n=noise(p*vec2(.027,.121));
       float groove=prLine(p.y+7.*sin(p.x*.033),7.+22.*k.x,.08+.26*v);
       float cut=max(prStep(v-.84+.54*k.y),groove*smoothstep(.44,.55,n));
       vec3 ink=mix(#073837,#ed4d27,k.z*prRed(c));
       return mix(ink,#fbedd0,cut*(1.-prInk(uv,.65))); `],
    ['white-line','White-line engraving','white yale',
      'Light seems to be scratched out of black. Cutting into the end grain of hard wood allows remarkably fine pale marks.',
      'See how white threads bend across the water.',
      'Thin cuts can disappear when the view shrinks.',
      'Use a dark wood engraving with fine white threads in the sea. Preserve the shore shape and make sure the sky reads lighter than the cliffs.',
      [['Thread spacing',27,'Enlarge the space between white cuts.'],['Bend',45,'Bow the threads in long arcs.'],['Paper reveal',58,'Widen the light marks across the sky.']],
      `float t=q.y+31.*k.y*sin(q.x*.019+uv.y*4.)+1.6*noise(q*.045);
       float w=prLine(t,2.7+k.x*5.,pow(v,1.65)*(.6+k.z));
       float rim=prInk(uv,.19)*(.65+.35*sin(t));
       return mix(#111424,#f6f1dc,max(w,rim)); `],
    ['chiaroscuro-cut','Chiaroscuro woodcut','chiar',
      'A few related tones give the island volume. Separate blocks place broad shadows and middle tones while bare paper supplies the brightest light.',
      'Count the brown shapes on the tower.',
      'Overlapping tone blocks can swallow a shaded window.',
      'Model the tower with a brown key block, related tan tones and reserved paper. Keep its proportions and check for a distinct sunlit side.',
      [['Tone blocks',37,'Add intermediate shades of brown.'],['Paper reserve',48,'Leave more highlights unprinted.'],['Key line',56,'Strengthen the dark contour block.']],
      `float t=prBands(v-.14+.3*k.y,2.+floor(5.*k.x));
       vec3 b=mix(#40271b,#c58a51,prSat(t*1.6));
       return mix(mix(b,#fff2ce,smoothstep(.55,1.,t)),#392718,k.z*prInk(uv,.4)); `],
    ['ukiyo-e','Ukiyo-e landscape','uki bok',
      'Fine outlines hold separate fields of color together. Many Japanese ukiyo-e prints used a block per color. A graded application of ink, or bokashi, can soften a large sky.',
      'Compare the sky fade with the crisp roof.',
      'This studies the printing choices. A complete composition also needs deliberate cropping and rhythm.',
      'Use an ukiyo-e landscape palette with a graded sky, indigo outlines and vermilion roofs. Keep the horizon fixed and check that the tower stays pale.',
      [['Key line',47,'Thicken the indigo contours.'],['Bokashi',77,'Deepen the blue toward the top.'],['Vermilion',83,'Increase the warm roof ink.']],
      `float t=prBands(v,5.);
       vec3 b=mix(#284554,#f8eaca,t);
       b=mix(b,mix(#16536a,#b1d5ca,t),smoothstep(.01,.17,c.b-c.r));
       b=mix(b,#c74424,k.z*prRed(c));
       b=mix(b,#13467a,k.y*smoothstep(.48,1.,uv.y)*prFar(uv));
       return mix(b,#203744,prInk(uv,k.x)*.89)+prNoise(q)*.037; `],
    ['aizuri','Aizuri · blue print','blue uki',
      'The sea and sky share one family of blues. Aizuri prints rely mainly on blue ink, so the eye has to separate shapes by lightness.',
      'Compare the former red roof with the blue shadows.',
      'Hue alone can no longer identify the cottage.',
      'Print the island in layered blues on pale paper. Keep the tower distinct and check that the roof is still legible without red.',
      [['Indigo',59,'Shift from greenish blue to deep indigo.'],['Blue layers',52,'Increase the printed density.'],['Pale bands',44,'Show more steps toward white.']],
      `vec3 ink=mix(#006680,#091559,k.x);
       float t=prBands(pow(v,.65+1.65*k.y),3.+floor(k.z*6.));
       vec3 b=mix(ink,#f6f3df,t*t);
       b+=vec3(0.,.09,.21)*sin(t*3.14);
       return mix(b,ink,prInk(uv,.2)*.82); `],
    ['engraving','Copper engraving','eng hatch',
      'Curving lines swell in shadow. An engraver cuts grooves into a metal plate, where they hold ink. Denser crossings make a darker patch.',
      'Inspect the overlapping strokes below the roof.',
      'Dense lines can merge into gray on a small screen.',
      'Build copperplate shadows out of smooth, swelling lines. Keep the tower edges clean and check for a second line direction only in shadow.',
      [['Spacing',27,'Separate the engraved lines.'],['Swell',56,'Increase the line weight in dim areas.'],['Crosscuts',55,'Extend the second set of cuts into lighter regions.']],
      `float s=3.+6.*k.x;
       vec2 p=prTurn(q,.56)+8.*sin(q.yx*.023);
       float a=prLine(p.x,s,(1.-v)*(.5+k.y));
       float b=prLine(p.y,s*1.2,(.28+.57*k.z-v)*1.5);
       return mix(#fff8e4,#35261c,max(max(a,b),prInk(uv,.24))); `],
    ['etching','Line etching','etch',
      'A loose web of fine lines suggests a quick observation. In etching, acid bites the exposed paths traced through a protective ground.',
      'Follow the short, wandering hatch marks around the rocks.',
      'The broken marks here are a stylistic choice. Acid can also produce very clean lines.',
      'Add loose etched marks with open paper above the lighthouse. Preserve its proportions and check for interrupted strokes across the rocks.',
      [['Wander',55,'Let strokes deviate from straight paths.'],['Breaks',47,'Shorten the etched marks.'],['Plate tone',32,'Leave a faint overall ink veil.']],
      `vec2 p=prTurn(q,.9);
       float n=noise(p*vec2(.05,.4));
       float a=prLine(p.y+k.x*6.*noise(q*.092),4.3,.14+(1.-v)*.43);
       a*=smoothstep(.025,.16,1.-v-.68*k.y+.7*(n-.5));
       float e=prInk(uv,.12);
       return mix(#fffae8,#39332a,prSat(max(a,e)+k.z*(1.-v)*.72)); `],
    ['drypoint','Drypoint','dry',
      'A soft fringe gathers around a dark line. A drypoint needle pushes up a ridge of metal called a burr, which also holds ink.',
      'Look just outside the cottage roofline.',
      'Broad fringes can turn small gaps into a single blot.',
      'Give contours a drypoint burr with a crisp dark core and feathery fringe. Preserve the windows and check that nearby lines stay separate.',
      [['Burr width',58,'Spread the dark fringe outward.'],['Fiber',57,'Roughen the fringe.'],['Wipe',45,'Clear residual ink from lighter planes.']],
      `float r=noise(q*.48)-.5;
       float core=prInk(uv,.08);
       float burr=edge(uv,1.6+6.*k.x)*(.68+1.2*r*k.y);
       float wash=pow(1.-v,1.+k.z*2.)*(.92+.19*r);
       return mix(#fff6e2,#231923,prSat(max(core,burr)+wash)); `],
    ['mezzotint','Mezzotint','mezzo',
      'Light emerges gradually from a deep black field. Smoothing a roughened metal plate reduces how much ink it holds, letting soft highlights appear.',
      'Watch the pale tower emerge from grainy shadows.',
      'Heavy blacks can bury the entire treeline.',
      'Reveal the sunlit tower from velvety mezzotint blacks. Preserve its curved shading and check for a soft transition instead of contour lines.',
      [['Burnish',51,'Bring more light out of the plate.'],['Tooth',47,'Strengthen the rough grain.'],['Warmth',38,'Warm the paper and dark ink.']],
      `float t=pow(v,4.7-3.85*k.x);
       t=prSat(t+prNoise(q)*k.y*sqrt(t*(1.-t)));
       return mix(mix(#030611,#27130e,k.z),mix(#edf6ff,#ffe1a9,k.z),t); `],
    ['aquatint','Aquatint','aqua',
      'Shadows resemble pools of wash. Tiny particles protect parts of the plate from acid, creating a granular field of ink pockets across each tone.',
      'Study the speckled boundary between two cliff tones.',
      'Large grains compete with the little boat.',
      'Use warm aquatint washes with visible grain. Preserve the major planes of the rocks and check for broad tonal steps without obvious hatching.',
      [['Washes',44,'Increase the number of tonal steps.'],['Resin grain',61,'Make speckles more prominent.'],['Depth',51,'Darken all but the highest lights.']],
      `float n=.6*prNoise(q)+noise(q*.41)-.5;
       float t=prBands(pow(v,.7+1.2*k.z)+.17*k.y*n,2.+floor(k.x*6.));
       return mix(#3f261c,#ffedc8,prSat(t+.32*k.y*n)); `],
    ['stipple','À la poupée','daub yale',
      'Colored dots shade the island. In à la poupée printing, daubers place different inks on one plate for a single impression. Here that plate is a stipple engraving.',
      'Compare the warm marks on the roof with the blue marks below.',
      'This study colors broad areas. A real dauber would make very fine adjacent patches difficult to ink separately.',
      'Use a color stipple engraving with blue, green and ochre inks on one plate. Keep the light direction and check that dots take on the local ink color.',
      [['Mark size',41,'Enlarge the individual points.'],['Colored ink',88,'Replace black with locally chosen inks.'],['Density',62,'Add dots to the middle tones.']],
      `float a=0.;
       for(int i=0;i<3;i++){
         vec2 p=prTurn(q,.81*float(i))/(3.1+4.*k.x)+float(i)*17.;
         vec2 j=vec2(hash(floor(p)),hash(floor(p)+3.71))-.5;
         float r=length(fract(p)-.5-j*.38);
         float d=step(hash(floor(p)-4.5),(.95-v)*(.85+k.z));
         a=max(a,d*(1.-smoothstep(.19,.36,r)));
       }
       vec3 ink=mix(#a2480e,#0d624d,smoothstep(-.02,.08,c.g-c.r));
       ink=mix(ink,#194279,smoothstep(-.07,.08,c.b-c.g));
       return mix(#fffaec,mix(#251f1b,ink,k.y),max(a,max(.72*prInk(uv,.22),.6*pow(1.-v,2.)))); `],
    ['lithograph','Crayon lithograph','lith',
      'The picture keeps the tooth of a greasy crayon. Lithography uses a flat surface that accepts ink where the artist drew, retaining subtle changes in pressure.',
      'Find the grain catching in the middle tones.',
      'The coarse texture here suits a crayon study. Lithography can also carry a smooth wash.',
      'Give the cliff the broken tooth of a crayon lithograph. Keep the light direction and check for soft grain rather than regular dots.',
      [['Tooth',64,'Deepen the broken grain.'],['Pressure',47,'Fill in the pale gaps.'],['Stone scale',37,'Broaden the texture.']],
      `float n=noise(q/(1.+3.*k.z))+.57*prNoise(q)-.5;
       float t=prSat((v+.2-.5*k.y+n*k.x*.76)*1.32-.1);
       return mix(#171f26,#faf0dc,t); `]
  ]);

  family('Ink & screens', [
    ['screenprint','Spot-color screenprint','screen',
      'Solid patches lock together like pieces of a sign. A stencil controls where ink passes through a mesh, so each ink can have its own clear boundary.',
      'Follow the seam between teal shadow and golden light.',
      'A small set of opaque colors loses subtle reflections.',
      'Screenprint the coast in teal, ochre and charcoal on cream. Keep the tower silhouette and verify that the three inks separate from a distance.',
      [['Shadow area',51,'Expand the dark stencil.'],['Gold area',56,'Cover more of the middle tones with gold.'],['Wear',23,'Expose flecks of paper.']],
      `float t=v+.12*(c.r-c.b);
       vec3 b=mix(#18988b,#ffa92a,prStep(t-.72+.32*k.y+prRed(c)*.31));
       b=mix(b,#112937,prStep(.13+.43*k.x-t));
       return mix(b,#fff2ce,max(prStep(t-.86),smoothstep(.97,1.,noise(q*.6)+k.z*.19))); `],
    ['pochoir','Pochoir','pochoir',
      'Crisp fields contain softer brush marks. In pochoir, color is applied by hand through stencils, leaving room for variation inside each opening.',
      'Look for streaks held inside clean boundaries.',
      'Brush marks alone cannot describe the stencil. Keep at least one hard boundary.',
      'Use hand-stenciled pochoir with coral, sage and buttery cream. Keep the coastline fixed and check that brush streaks stop at each boundary.',
      [['Brush drag',63,'Show more bristle marks.'],['Stroke tilt',38,'Rotate the brush direction.'],['Stencil count',42,'Use more value shapes.']],
      `vec2 p=prTurn(q,k.y*3.14);
       float t=prBands(v,3.+floor(k.z*4.));
       vec3 b=mix(#213749,#ffeab3,t);
       b=mix(b,#6ba688,smoothstep(.03,.24,c.g-c.r)*.86);
       b=mix(b,#ef5c41,prRed(c));
       return mix(b,#fff6d8,k.x*(.18+.45*noise(p*vec2(.014,.63)))*step(.15,t)); `],
    ['risograph','Risograph','riso',
      'Pink and blue overlap into purple. A Risograph applies ink through a stencil on a drum. Successive impressions may land slightly apart.',
      'Slide registration to zero and inspect both sides of the tower.',
      'Exaggerated offsets can create an unwanted double image.',
      'Print in blue and hot pink with grain and a narrow registration slip. Keep the island centered and check for purple only where inks overlap.',
      [['Registration slip',31,'Shift the pink plate sideways.'],['Pink ink',65,'Cover more of the lighter shapes.'],['Grain',62,'Scatter ink coverage.']],
      `vec3 d=src(uv-px*vec2(12.,-4.)*k.x);
       float n=prNoise(q)*.63*k.z;
       float a=prSat((.94-c.r)*1.21+n);
       float b=prSat((.87-d.g)*(.7+1.6*k.y)+prRed(d)*.5-n*.65);
       return #ffefd5*mix(vec3(1.),#1748f3,a)*mix(vec3(1.),#ff2470,b); `],
    ['split-fountain','Split fountain','split screen',
      'The ink itself changes color across the sheet. A split fountain blends adjacent inks in one pass, so a continuous rainbow can cross several objects.',
      'Turn the blend across the lighthouse and the water together.',
      'The change follows the page and can conflict with the light direction.',
      'Run a coral-to-violet blend through one dark stencil. Preserve the silhouette and verify that objects at the same page height share an ink color.',
      [['Angle',50,'Rotate the ink transition across the sheet.'],['Blend width',52,'Broaden the violet meeting point.'],['Coverage',48,'Leave less bare paper.']],
      `float x=prTurn(uv-.5,k.x*3.14).x;
       float w=.035+.69*k.y;
       vec3 ink=mix(#122497,#ff4934,smoothstep(-w,w,x));
       return mix(ink,#fff1ce,prBands(1.47*v-.15-.46*k.z,3.)); `],
    ['duotone','Duotone','duo',
      'Two inks share one grayscale image. Different response curves can keep warm detail in the lighter tones and cool depth in the shadows.',
      'Check where the warm ink gives way to navy.',
      'Original color relationships disappear. Use separate color masks if the red roof must stay red.',
      'Reproduce the scene with amber midtones and navy shadows. Preserve the lighting and check that the brightest wall still shows paper.',
      [['Dark ink',51,'Extend navy into lighter regions.'],['Light ink',76,'Increase amber coverage.'],['Overlap',53,'Allow both inks into the same tones.']],
      `float a=1.-smoothstep(.04,.38+.55*k.x,v);
       float b=prSat((1.-v)*2.*k.y)*smoothstep(-k.z,.5,v);
       return #fff8df*mix(vec3(1.),#09245c,a)*mix(vec3(1.),#ff842e,b); `],
    ['halftone','Dot halftone','half yale',
      'Different-sized dots create apparent gray. Their centers stay equally spaced while larger discs cover more paper in dark areas.',
      'Compare dot size in the sky and below the eaves.',
      'A coarse screen can break thin lines. Inspect the result at its final size.',
      'Use a single black halftone with variable dot size. Keep the sky pale and check that dot centers stay on one grid.',
      [['Dot pitch',33,'Increase the distance between dots.'],['Screen angle',75,'Turn the grid through sixty degrees.'],['Ink spread',48,'Enlarge dots at the same light level.']],
      `float a=prDots(prTurn(q,1.0472*k.y),3.7+13.*k.x,1.33-v-.7*(1.-k.z));
       return mix(#f7f1df,#201e22,a); `],
    ['cmyk','Four-color halftone','yale half',
      'Four angled dot grids rebuild color. Cyan, magenta and yellow darken the page together, while a black plate can carry shared shadow detail.',
      'Inspect the colored rosettes near the sea.',
      'This display preview exaggerates the dots. It cannot predict an actual press proof.',
      'Separate the scene into four angled dot screens. Preserve the palette at a distance and check for cyan and yellow points inside greens.',
      [['Dot pitch',29,'Enlarge the four screens.'],['Black plate',73,'Move shared ink density into black.'],['Registration slip',12,'Separate the color plates slightly.']],
      `float s=4.+11.*k.x;
       vec2 d=vec2(7.*k.z,0.);
       vec3 a=1.-src(uv+d*px),b=1.-src(uv-d*px);
       float z=(1.-max(max(c.r,c.g),c.b))*k.y;
       vec3 ink=vec3(prDots(prTurn(q+d,.262),s,a.r-z),prDots(prTurn(q-d,1.309),s,b.g-z),prDots(q,s,1.-c.b-z));
       return (vec3(1.)-.91*ink)*(1.-.91*prDots(prTurn(q,.785),s,z)); `],
    ['line-screen','Line screen','yale half',
      'A row of bands becomes a picture when each stripe thickens in shadow. This line variant of a halftone gives the entire image a direction.',
      'Follow one line as it crosses the tower.',
      'Stripes parallel to the horizon can hide the waterline.',
      'Use a diagonal line screen. Preserve the framing and check for thicker stripes below the roof while spacing stays constant.',
      [['Pitch',46,'Spread stripes apart.'],['Rotation',57,'Rotate the screen.'],['Weight',43,'Thicken all stripes.']],
      `float a=prLine(prTurn(q,2.35*k.y).x,3.+13.*k.x,1.-v+.53*(k.z-.4));
       return mix(#fff2c9,#0e3444,a); `],
    ['stochastic-screen','Stochastic screen','yale',
      'The grain thickens without forming a grid. Here each mark has the same size, but darker areas contain more of them.',
      'Compare the sky texture with a regular dot halftone.',
      'Large random marks can resemble static. The preview uses a simple probability mask.',
      'Rebuild the island with scattered equal-sized marks. Keep the lighting and check for fewer dots in highlights without visible rows.',
      [['Mark size',19,'Increase each speck of ink.'],['Density',48,'Add specks to the midtones.'],['Ink hue',32,'Shift charcoal toward sea green.']],
      `float a=step(pow(v,.47+1.19*k.y),hash(floor(q/(1.+3.*k.x))));
       return mix(#fff6da,mix(#111020,#016971,k.z),a); `],
    ['photocopy','Photocopied zine','zine',
      'The scene breaks into ragged black shapes. This punk zine treatment pushes contrast until uneven toner and paper gaps become visible.',
      'Inspect the flecks along the lighthouse edges.',
      'Crushed blacks can merge the boat with its shadow.',
      'Make a high-contrast black photocopy with worn toner. Preserve the tower outline and check that small gaps survive in the railings.',
      [['Black level',51,'Turn more middle tones black.'],['Toner breakup',56,'Add coarse flecks and holes.'],['Drag',34,'Stretch the ink horizontally.']],
      `float n=prNoise(q)+noise(q*.23)-.5;
       float a=mix(v,lum(src(uv+px*vec2(6.*k.z*noise(vec2(q.y*.17,1.)),0.))),.78);
       float t=prStep(a-.19-.58*k.x+k.y*.54*n-.2*edge(uv,2.));
       return mix(#19171a,#f3eee6,t)+.065*n; `],
    ['moire','Moiré interference','moire yale',
      'Broad ripples appear when two fine patterns overlap at slightly different angles. A tiny rotation can move an entire dark band.',
      'Turn the second screen slowly while watching the sky.',
      'Fine grids may shimmer during resizing. Treat the ripples as an intentional texture.',
      'Overlay two fine blue screens with a slight angle difference. Keep the tower legible and verify broad ripples appear in the sky.',
      [['Angle gap',37,'Narrow the broad interference bands.'],['Pitch',43,'Increase both screen periods.'],['Second screen',77,'Make the interference easier to see.']],
      `float s=4.+7.*k.y;
       float a=prLine(q.y,s,.62-.37*v);
       float b=prLine(prTurn(q,.3*k.x).y,s,.44);
       return mix(#0f1751,#e3f7fc,(.18+.82*v)*(1.-a*.73)*(1.-b*k.z*.7)); `]
  ]);

  family('Comics', [
    ['ligne-claire','Ligne claire','clear',
      'Every object gets a similarly weighted outline. This clear-line comics approach lets distant details compete with the foreground for attention.',
      'Compare lines around the boat and the tower.',
      'An even outline can flatten depth. Let color separate the planes.',
      'Use even dark outlines and pale clear fills. Keep all props and check that near and far contours have similar weight.',
      [['Pen width',29,'Thicken the outlines.'],['Pastel wash',42,'Lighten the fills.'],['Flatness',78,'Simplify interior color variation.']],
      `vec3 b=mix(c,floor(soft(uv,1.3)*5.+.5)/5.,k.z);
       b=mix(b,#fff6d8,.54*k.y);
       return mix(b,#232537,prInk(uv,k.x)); `],
    ['brush-ink','Variable brush line','clear',
      'A stroke changes width like a brush under pressure. This study puts heavy strokes on the shadow side to reinforce the sense of weight.',
      'Compare both edges of the tower.',
      'Heavy strokes may crowd small details like windows.',
      'Ink with a tapering brush. Preserve the light direction and check that shadow edges weigh more than lit edges.',
      [['Pressure',66,'Thicken the strokes in shadow.'],['Taper',68,'Thin strokes in brighter regions.'],['Wash',34,'Restore color behind the strokes.']],
      `float t=prSat(.12+k.x*1.7*(1.-v*k.y)-k.y*v*.52);
       float a=prInk(uv,t)*(.95-.38*v*k.y);
       return mix(mix(#fff9e9,c,k.z),#130f26,a); `],
    ['spot-blacks','Spot blacks','spot',
      'Large black shapes anchor a panel. Comic artists can group shadows into solid masses, leaving the eye to complete missing detail.',
      'Watch where the cliff joins the dark trees.',
      'Automatic grouping can hide important gaps that an illustrator would reserve.',
      'Group the darkest cliff and tree shapes into solid black. Preserve the white tower and check for a clean silhouette at small size.',
      [['Black mass',45,'Link larger patches of shadow.'],['Interior lines',57,'Restore detail in white areas.'],['Red accent',18,'Isolate the red roofs as a focal point.']],
      `float a=prStep(.13+.61*k.x-lum(soft(uv,1.1)));
       vec3 b=mix(#fffaf1,#df1837,k.z*prRed(c));
       return mix(b,#0f0913,max(a*(1.-k.z*prRed(c)),prInk(uv,.48)*k.y)); `],
    ['ben-day','Pop art · Ben Day','pop',
      'Bold dots tint whole color fields. Here each patch uses a fixed dot size, giving a flatter comic-print effect than a continuously shaded halftone.',
      'Look for identical dots across the blue sky.',
      'Big decorative dots can become the subject.',
      'Use primary-color pop art with equal-size dots over broad fills. Keep the outlines bold and check that no dots obscure the roof.',
      [['Grid size',56,'Move the dot centers farther apart.'],['Tint',47,'Increase the uniform dot diameter.'],['Ink edge',67,'Thicken the black borders.']],
      `float d=prDots(prTurn(q,.785),4.+11.*k.x,.035+.55*k.y);
       vec3 b=mix(mix(#ffe73c,#ff7928,d),mix(#cafafa,#1463cd,d),step(c.r,c.b));
       b=mix(b,#f42628,prRed(c));
       b=mix(b,#fffdeb,prStep(v-.85));
       return mix(b,#140f20,max(prInk(uv,k.z),prStep(.24-v))); `],
    ['comic-tone','Manga screentone','tone',
      'Regular patterns fill selected regions. Manga screentones can supply a few dependable grays without smudging the white paper.',
      'Look for white highlights between patches of dots.',
      'Fine tones can generate moiré when scaled.',
      'Apply two stepped manga screentones. Preserve white highlights and check for solid black only in deep shadows and key lines.',
      [['Frequency',54,'Fit more dots into each region.'],['Tone density',49,'Darken both screentones.'],['White reserve',42,'Leave more areas clear.']],
      `float a=prDots(prTurn(q,.785),10.-6.6*k.x,(.08+.43*k.y)*(.63+step(v,.48)));
       a*=step(v,.94-.35*k.z);
       return vec3(1.-max(max(a,prStep(.22-v)),prInk(uv,.4))); `],
    ['white-halo','Manga white outline','halo',
      'A white gap separates the subject from a busy background. This manga inking trick protects the silhouette even when both layers use dark strokes.',
      'Inspect the white border on the sky side of the lantern.',
      'A thick uniform gap can make the subject look like a sticker. Here the gap follows depth jumps.',
      'Reserve a white border around the island against darker background ink. Keep a thin black inner line and check the lantern against the sky.',
      [['White gap',54,'Widen the white separation.'],['Background ink',73,'Darken the area behind the island.'],['Inner pen',42,'Thicken the inner contour.']],
      `vec2 d=px*(2.+12.*k.x);
       float nearZ=min(min(depthAt(uv+d.xy),depthAt(uv-d.xy)),min(depthAt(uv+vec2(d.x,-d.y)),depthAt(uv+vec2(-d.x,d.y))));
       float halo=smoothstep(.72,2.,depthAt(uv)-nearZ);
       float t=prBands(v,4.)*(1.-prInk(uv,k.z));
       return vec3(mix(t*(1.-k.y*.98*prFar(uv)),1.,halo)); `],
    ['focus-lines','Manga focus lines','line',
      'Inward-pointing wedges give the center a sudden sense of importance. Their common destination directs the eye even in a still panel.',
      'Follow the wedges from the corners into the clear opening.',
      'The opening stays fixed on the page when the camera moves.',
      'Add converging focus lines from the margins. Keep the subject clear and check that the rays lead toward the tower.',
      [['Center X',49,'Aim farther right.'],['Clear radius',52,'Protect a larger center.'],['Ray count',42,'Pack more rays into the margin.']],
      `vec2 p=(uv-vec2(.27+.46*k.x,.55))*res/res.y;
       float r=length(p);
       float f=(atan(p.y,p.x+.00001)/6.2832+.5)*floor(60.+235.*k.z);
       float a=smoothstep(.04,.44,r-.33*k.y-.25*hash(vec2(floor(f),.8)));
       float b=smoothstep(.01,.06,a*.45-abs(fract(f)-.5));
       return vec3((1.-max(prInk(uv,.32),b))*(.34+.66*prBands(v,3.))); `],
    ['speed-lines','Speed lines','line',
      'Parallel trails imply rapid travel along a shared axis. Changing the angle can turn a quiet horizontal sweep into a steep dive.',
      'Compare the streaks at the page edges with the still center.',
      'These marks imply movement even when the island is stationary.',
      'Place tapered speed lines at the panel edges. Keep the center sharp and verify that the strokes agree on one direction.',
      [['Travel angle',55,'Tilt the streaks.'],['Length',61,'Extend streaks into the panel.'],['Line count',52,'Increase stroke density.']],
      `vec2 p=prTurn((uv-.5)*res,(k.x-.5)*2.8);
       float f=p.y/(9.-6.*k.z);
       float n=hash(vec2(floor(f),.8));
       float a=smoothstep(.04,.42,abs(p.x)/res.y-.44*n+.47*k.y-.29);
       float b=smoothstep(.01,.08,a*.46-abs(fract(f)-.5));
       return mix(c*1.13,#101222,max(prInk(uv,.4),b)); `]
  ]);

  family('Poster design', [
    ['park-poster','WPA travel poster','wpa wpas',
      'Broad color shapes make a destination easy to recognize. This study borrows the limited palette of screenprinted American tourism posters from the Works Progress Administration.',
      'Read the shore, trees and tower as separate large shapes.',
      'The image studies the illustration. Leave room for lettering in a finished travel poster.',
      'Reduce the coast to layered teal, pine and ochre shapes. Preserve the landforms and check for a readable destination at postcard size.',
      [['Shape count',38,'Add more landscape tones.'],['Sun warmth',65,'Bring ochre into the sunlit slopes.'],['Distance haze',39,'Lighten distant shapes.']],
      `float t=prBands(lum(soft(uv,1.25)),3.+floor(k.x*5.));
       vec3 b=mix(#123d39,#f8cc77,t);
       b=mix(b,mix(#084262,#9ed4ca,t),smoothstep(.01,.12,c.b-c.r));
       b=mix(b,#e76632,k.y*max(prRed(c),.56*smoothstep(.04,.17,c.r-c.b)));
       b=mix(b,#ffefc9,prStep(v-.84));
       return mix(b,#fff1ce,prFar(uv)*k.z*.59)+.033*prNoise(q); `],
    ['deco-sun','Art Deco sunburst','deco',
      'A fan of rays turns the sky into an ornament. The sunburst motif repeats one wedge around a center, making order and symmetry visible.',
      'Trace the gold rays behind the tower.',
      'The motif alone evokes one aspect of Art Deco. Lettering and ornamental framing would carry the rest.',
      'Place a geometric gold sunburst behind the lighthouse. Keep the land dark and check that rays stop at the silhouette.',
      [['Sun position',47,'Move the sun toward the right.'],['Ray count',54,'Make the fan more intricate.'],['Gilding',68,'Strengthen the gold edging.']],
      `vec2 p=(uv-vec2(.17+.66*k.x,.47))*res/res.y;
       float a=atan(p.y,p.x+.00001)*floor(6.+k.y*25.);
       vec3 gold=#efc274;
       vec3 sky=mix(#234456,gold,max(step(0.,cos(a)),step(length(p),.21)));
       vec3 b=mix(#10172b,#467275,prBands(v,3.));
       return mix(mix(b,gold,k.z*prInk(uv,.37)),sky,prFar(uv)); `],
    ['constructivist','Constructivist collage','con',
      'A red diagonal cuts across an image reduced to black and cream. The angle gives the design a direction, borrowing geometric contrasts from Constructivist graphics.',
      'See how the dark tower interrupts the red stripe.',
      'This exercise isolates shapes and contrast. Typography also mattered greatly to Constructivist communication.',
      'Combine a high-contrast cutout and diagonal red shapes. Keep the lighthouse upright and check where its silhouette breaks the stripe.',
      [['Diagonal',69,'Tilt the red stripe.'],['Band width',44,'Increase the area of red.'],['Photo contrast',62,'Compress the grayscale cutout.']],
      `vec2 p=(uv-.5)*res/res.y;
       float t=prTurn(p,(k.x-.5)*2.5).y;
       float a=step(abs(t-.14),.036+.28*k.y);
       float disc=step(length(p-vec2(.31,.18)),.24);
       vec3 b=mix(#efe3c4,#db2418,abs(disc-a));
       float h=prSat((v-.52)*(1.+5.*k.z)+.48);
       return mix(mix(#151719,#f1e4ce,h),b,prFar(uv))+.055*prNoise(q); `],
    ['object-poster','Sachplakat','obj',
      'A single thing dominates an empty background. The German object poster pairs a simplified subject with minimal text, so the object must carry the idea.',
      'Check whether the island holds together as one emblem.',
      'Here the island stands in for a product. A finished poster would also need a name.',
      'Isolate the island like an object poster on a solid field. Keep the tower red and cream and verify that the empty area could hold a headline.',
      [['Backdrop',65,'Shift the solid field from blue to orange.'],['Simplify',55,'Reduce the subject to fewer colors.'],['Isolation',53,'Clear distant detail from around the subject.']],
      `float dist=smoothstep(15.,17.,depthAt(uv)-9.*(1.-k.z));
       float sea=smoothstep(.07,.23,c.b-c.r)*(1.-smoothstep(.27,.54,uv.y));
       vec3 b=mix(#143239,#fff3bd,prBands(v,7.-floor(5.*k.y)));
       return mix(mix(b,#dc321c,prRed(c)),mix(#2477b0,#ff9828,k.x),max(dist,sea)); `],
    ['silhouette','Paper silhouette','sil',
      'A single flat shape carries the entire subject. Losing interior detail makes the outer profile and the gaps around it crucial.',
      'Read the lantern, treetops and sail by outline alone.',
      'Overlapping objects merge. Use a different angle if their contours need to separate.',
      'Reduce the shore to a dark paper silhouette against a pale sky. Preserve the profile and check that the lighthouse is identifiable without windows.',
      [['Cut depth',60,'Include more distant shapes.'],['Paper',48,'Warm the backing paper.'],['Ink',36,'Tint the dark shape blue.']],
      `float t=14.+14.*k.x;
       float a=smoothstep(t,t+.12,depthAt(uv));
       return mix(mix(#0e0b0a,#123865,k.z),mix(#fffbef,#edb87f,k.y),a)+.022*prNoise(q); `],
    ['cut-paper','Cut-paper collage','cut',
      'The island looks assembled from bright paper shapes. Cutting a painted sheet defines color and contour in one operation. An offset shadow suggests a raised layer here.',
      'Check for a thin shadow just beyond the tower.',
      'Strong shadows turn a flat collage into a relief.',
      'Assemble the scene from saturated cut-paper pieces. Keep the silhouette familiar and check for a narrow consistent shadow between layers.',
      [['Cut wobble',32,'Make the contours less regular.'],['Layer lift',46,'Separate the pieces from their shadows.'],['Color punch',64,'Deepen the paper colors.']],
      `vec2 u=uv+px*vec2(noise(q*.052)-.5,noise(q*.083)-.5)*7.*k.x;
       vec3 b=soft(u,1.4);
       b=mix(vec3(lum(b)),b,.79+1.55*k.z);
       b=floor(b*4.+.5)/4.;
       float a=step(.16,depthAt(u)-depthAt(u+px*vec2(-9.,11.)*k.y));
       return mix(#fff1d2,b,.85)*(1.-.33*a)+prNoise(q)*.05; `],
    ['psychedelia','Psychedelic poster','psych',
      'Bands of intense color seem to pulse against their neighbors. This borrows saturated ink and flowing shapes from psychedelic concert graphics.',
      'See how adjacent hues change the apparent edge of the sky.',
      'Competing colors can make a scene uncomfortable to scan. Protect a quiet area for type.',
      'Wrap the coast in flowing bands of saturated color. Keep the tower geometry fixed and verify that its outline survives the color changes.',
      [['Color cycles',35,'Repeat the rainbow more often.'],['Flow',55,'Wave the bands across the scene.'],['Hue shift',42,'Rotate the starting hue.']],
      `float t=v*(.75+2.6*k.x)+.875*k.z+k.y*.42*sin(uv.y*15.+3.*sin(uv.x*9.));
       vec3 b=.52+.47*cos(6.283*floor(t*8.)/8.+vec3(.1,2.4,4.2));
       return mix(b,#400852,prInk(uv,.48)); `],
    ['op-art','Op art','op',
      'Repeating stripes appear to buckle and vibrate. Varying their spacing around a fixed image creates an illusion of depth on a flat page.',
      'Look for bending stripes across otherwise still water.',
      'Closely packed stripes can be uncomfortable. Increase spacing or choose a quieter style.',
      'Bend black and white stripes around the island. Preserve the tower outline and check for an optical bulge without moving the camera.',
      [['Spacing',53,'Broaden the stripes.'],['Curvature',59,'Bend straight lines into waves.'],['Image contrast',64,'Make the original island easier to see.']],
      `vec2 p=(uv-.5)*res/res.y;
       float x=q.x+44.*k.y*sin(6.*length(p)+p.y*4.)+22.*k.y*lum(soft(uv,3.));
       float a=prLine(x,6.+17.*k.x,.5+(.5-v)*k.z);
       return vec3(1.-mix(a,1.-v,k.z*.29)); `]
  ]);
})();
