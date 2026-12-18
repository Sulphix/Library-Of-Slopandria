// Single-pass studies of marks, surfaces and art direction. Screen space keeps
// the size of the paper grain independent of the distance to the lighthouse.
(() => {
  const met = 'https://www.metmuseum.org/';
  const media = met + 'perspectives/materials-and-techniques-drawing-';
  const work = met + 'art/collection/search/';
  const ng = 'https://www.nationalgallery.org.uk/paintings/glossary/';
  const moma = 'https://www.moma.org/collection/terms/';
  const sources = {
    basics: ['NGA · Drawing techniques', 'https://www.nga.gov/educational-resources/explore-basics-drawing'],
    brush: ['NGA · Painting techniques', 'https://www.nga.gov/educational-resources/explore-basics-painting'],
    dots: ['The Met · Ink dot drawing', work + '484622'],
    haboku: ['The Met · Splashed-Ink Landscape', work + '53228'],
    waves: ['The Met · Fans upon Waves', work + '48922'],
    mineral: ['The Met · Wu Guxiang’s landscape', work + '737780'],
    lapis: ['The Met · Illuminated opening page', work + '455040'],
    night: ['The Met · Nocturne', work + '337702'],
    neo: ['The Met · Neo-Impressionism', met + 'exhibitions/listings/2001/paul-signac-circle'],
    expressionism: ['MoMA · Expressionism', moma + 'expressionism'],
    futurism: ['MoMA · Futurism', moma + 'futurism']
  };
  function register(base, museum, titles) {
    for (const [slug, title] of Object.entries(titles)) {
      sources[slug] = [museum + ' · ' + title, base + slug];
    }
  }
  register(media, 'The Met', {
    graphite:'Graphite', charcoal:'Charcoal', metalpoint:'Metalpoint', chalk:'Chalk',
    pastel:'Pastel', ink:'Ink', watercolor:'Watercolor'
  });
  register(ng, 'National Gallery', {
    oil:'Oil', scumble:'Scumble', glaze:'Glaze', impasto:'Impasto', sfumato:'Sfumato',
    grisaille:'Grisaille', chiaroscuro:'Chiaroscuro', tenebrism:'Tenebrism'
  });
  register(met + 'essays/', 'The Met', {
    fauvism:'Fauvism', romanticism:'Romanticism', symbolism:'Symbolism', cubism:'Cubism',
    'the-nabis-and-decorative-painting':'The Nabis and Decorative Painting',
    'geometric-abstraction':'Geometric Abstraction',
    'abstract-expressionism':'Abstract Expressionism',
    'impressionism-art-and-modernity':'Impressionism'
  });

  addGLSL('paint', `
    const vec3 pPaper=vec3(1.,.972,.905), pInk=vec3(.09,.105,.14);
    float pSat(float a){return clamp(a,0.,1.);}
    vec3 pColor(vec3 a,float amount){return mix(vec3(lum(a)),a,amount);}
    vec2 pFlow(vec2 q){
      return vec2(noise(q),noise(q+vec2(13.7,-8.6)))-.5;
    }
    vec2 pWarp(vec2 q,float amount){
      vec2 t=q*res;
      return q+amount*px*(pFlow(t*.07)+.35*pFlow(t*.33));
    }
    float pGrain(vec2 q){
      return hash(floor(q))-.5+.5*(noise(q*.6)-.5);
    }
    float pLines(float x,float period,float width){
      float d=abs(fract(x/period)-.5)*period;
      return 1.-smoothstep(width-.55,width+.55,d);
    }
    vec3 pLevels(vec3 a,float levels){
      return floor(a*levels+.5)/levels;
    }
    vec3 pTones(float t,vec3 dark,vec3 mid,vec3 light){
      return mix(mix(dark,mid,smoothstep(.04,.55,t)),light,smoothstep(.55,.98,t));
    }
    // Nearest jittered brush centre, with elongated dabs in a rotated frame.
    // xy gives the source location, z the radius, w a mark-specific seed.
    vec4 pDab(vec2 q,vec2 size,float angle){
      vec2 axis=vec2(cos(angle),sin(angle));
      mat2 rot=mat2(axis,vec2(-axis.y,axis.x));
      vec2 t=(q*rot)/size;
      vec4 best=vec4(0.,0.,10.,0.);
      for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
        vec2 cell=floor(t)+vec2(float(x),float(y));
        float r=hash(cell);
        vec2 center=cell+.1+.8*vec2(r,hash(cell+33.));
        vec2 off=t-center;
        float d=dot(off,off);
        if(d<best.z)best=vec4(rot*(center*size)*px,d,r);
      }
      best.z=sqrt(best.z);
      return best;
    }
  `);
  function group(name, rows) {
    for (const row of rows) {
      row[0] = 'paint-' + row[0];
      row[8] = 'vec2 p=uv*res; float v=lum(c),g=pGrain(p);\n' + row[8];
    }
    addStyles(name,sources,rows);
  }

  group('Drawing', [
    ['graphite','Graphite pencil','graphite basics',
      'A few thin strokes describe the roof. More pressure and overlapping pencil marks turn the same gray into a solid shadow.',
      'Trace the roofline, then look for sloping strokes inside the cliff.',
      'Small, low-contrast marks fade at thumbnail size.',
      'Sketch the island in graphite. Keep the tower upright and check that pencil strokes stay visible inside its shaded side.',
      [['Pressure',64,'Deepen the graphite'],['Stroke spacing',35,'Separate the diagonal strokes'],['Tooth',44,'Let rough paper interrupt marks']],
      `float h=pLines(p.x*.62+p.y*.79+noise(p*.09),2.6+k.y*5.,.53);
       float a=(1.-v)*(.37+.64*h)+edge(uv,1.)*.67;
       return mix(pPaper,pInk,pSat(a*(.45+k.x*1.25)*(1.+k.z*g*1.5))); `],
    ['charcoal','Charcoal','charcoal',
      'The shadows feel heavy and soft together. Loose charcoal particles spread into broad gray patches and lift away for bright accents.',
      'Follow the smudged transition between the cliff and the sea.',
      'Heavy blending can bury fine railings.',
      'Mass the rocks in black charcoal, smudge the perimeter and lift the lights. Preserve the coastline and check the white tower still separates from the sky.',
      [['Black mass',64,'Push more grays into black'],['Smudge',58,'Spread marks sideways'],['Lift',51,'Clear the brightest patches']],
      `vec2 q=pWarp(uv,2.+4.*k.y);
       float l=lum(soft(q+px*vec2(5.,1.)*k.y,3.8*k.y));
       float t=mix(v,l,.76)+g*.15-.25*edge(q,2.);
       t=smoothstep(.02+.39*k.x,1.12-.35*k.z,t);
       return mix(vec3(.065,.057,.06),pPaper,t)+.065*g;`],
    ['silverpoint','Silverpoint','metalpoint',
      'A silver stylus deposits tiny traces of metal on a prepared ground. Pale fine lines let the paper color carry much of the picture.',
      'Watch for white accents against the tinted sheet around the tower.',
      'This study adds white heightening. A silver stylus alone cannot draw those highlights.',
      'Suggest silverpoint with delicate gray-brown hatching and white gouache lights. Preserve the framing and check that the darkest lines remain soft gray.',
      [['Ground tint',68,'Move from cream to blue-gray'],['Line layers',70,'Deepen fine strokes'],['White accents',67,'Brighten the lit faces']],
      `vec3 base=mix(pPaper,vec3(.57,.72,.74),k.x);
       float h=pLines(p.y-.38*p.x,3.3,.42);
       float a=h*(1.-v)+.78*edge(uv,.72);
       return mix(mix(base,vec3(.25,.205,.16),pSat(a*(.17+.8*k.y))),pPaper,smoothstep(.68,.95,v)*k.z)+.037*g;`],
    ['sanguine','Sanguine · red chalk','chalk',
      'Earth-red chalk gives both line and shade the same warmth. Rubbing spreads chalk from a narrow mark into a veil of tone.',
      'Compare the sharp pines with the rusty haze around their bases.',
      'The roof loses its color contrast with the ground.',
      'Use red chalk on buff paper, blending the broad shadows. Keep the roof silhouette intact and check it reads without a separate roof color.',
      [['Chalk load',71,'Build rust-red tones'],['Rubbing',47,'Blend the hatching'],['Paper warmth',54,'Tint exposed areas']],
      `float h=pLines(dot(p,vec2(.73,.69))+.6*noise(p*.16),4.,1.);
       float t=mix((1.-v)*(.36+h),1.-lum(soft(uv,2.4)),k.y)+.65*edge(uv,1.3);
       return mix(mix(vec3(1.),vec3(.92,.77,.59),k.z),vec3(.46,.13,.06),pSat((t+g*.15)*(.32+1.4*k.x)));`],
    ['three-chalks','Trois crayons','chalk',
      'Three chalks divide the work. On toned paper, black anchors the depths, red warms the middle and white lifts the light.',
      'Compare white tower walls with red slopes and dark tree trunks.',
      'Too much white makes it hard to see which face catches the most light.',
      'Use a three-chalk drawing on gray paper. Keep the pines darkest and verify the sunlit tower has white accents above the warm middle tones.',
      [['Black chalk',80,'Anchor the deepest values'],['Red chalk',63,'Warm the middle tones'],['White chalk',79,'Raise the lights']],
      `float t=v-.28*edge(uv,1.15)+g*.14;
       vec3 a=mix(vec3(.72,.675,.59),vec3(.74,.265,.12),k.y*(1.-smoothstep(.0,.32,abs(t-.49))));
       a=mix(a,pInk,k.x*(1.-smoothstep(.10,.47,t)));
       return mix(a,pPaper,k.z*smoothstep(.59,.87,t))+.055*g;`],
    ['pastel','Soft pastel','pastel',
      'Powdery color catches on the high points of the sheet. Soft pastel can be intensely colorful even when the marks look velvety.',
      'Look for flecks of cool paper breaking through the sea.',
      'Loose grain can compete with small wave highlights.',
      'Build vivid soft pastel blocks on gray-blue paper. Keep the same coastline and check that exposed paper breaks up the water without erasing the boat.',
      [['Tooth',48,'Show more bare paper'],['Blend',52,'Smear the broad marks'],['Pigment',75,'Increase color intensity']],
      `vec2 q=pWarp(uv,3.);
       float f=noise(vec2(p.x*.14+p.y*.16,p.y*.65))-.5;
       vec3 a=pColor(soft(q,3.4*k.y),.56+1.35*k.z)+.105+.14*f+.12*g;
       return mix(a,vec3(.34,.38,.49),smoothstep(.6-.57*k.x,.94-.49*k.x,g+.58*f));`],
    ['contour','Contour drawing','basics ink',
      'The scene reduces to boundaries. A contour line follows a change of shape and leaves the interior for the eye to complete.',
      'Trace the empty shape between the treetops and the tower.',
      'Overlapping surfaces become ambiguous without shading.',
      'Draw only dark contours on white. Keep the lighthouse profile and verify the island reads with the interior shading removed.',
      [['Line weight',36,'Widen the contours'],['Selectivity',51,'Omit weaker edges'],['Wobble',33,'Loosen the pen path']],
      `float a=edge(pWarp(uv,6.*k.z),.55+2.2*k.x);
       return mix(pPaper,pInk,smoothstep(.015+.34*k.y,.26+.6*k.y,a));`],
    ['crosshatch','Crosshatching','basics ink',
      'Lines cross to build shade. A single set is hatching. A second direction fills gaps and darkens the shadow.',
      'Look inside the cliff shadows for the second family of lines.',
      'Closely spaced lines can flicker as the camera moves.',
      'Hatch the coast in ink, crossing strokes only in shadow. Preserve the sky opening and check for single-direction strokes in the half tones.',
      [['Spacing',45,'Separate strokes'],['Crossing',66,'Extend the second pass'],['Ink weight',51,'Thicken both passes']],
      `float s=3.+6.*k.x, w=.26+.94*k.z;
       float a=pLines(dot(p,vec2(.8,.6)),s,w)*(1.-smoothstep(.39,.89,v));
       float b=pLines(dot(p,vec2(-.65,.76)),s*1.08,w)*(1.-smoothstep(.41*k.y,.19+.56*k.y,v));
       return mix(pPaper,pInk,pSat(max(a,b)+edge(uv,.9)));`],
    ['stippling','Ink stippling','dots',
      'A cloud of individual ink dots reads as gray at a distance. Where the dots crowd together, less paper shows through.',
      'Compare the sparse sky dots with the nearly solid rocks.',
      'Large dots can swallow small landmarks. Pointillism also uses dots but explores color relationships.',
      'Stipple the scene with black ink. Preserve the tower outline and check the sky uses visibly fewer dots than the rocks.',
      [['Spacing',38,'Spread apart the dots'],['Nib size',55,'Enlarge each dot'],['White space',49,'Skip dots in the lights']],
      `float s=2.4+5.*k.x;
       vec4 d=pDab(p,vec2(s),.17);
       float t=lum(src(d.xy));
       float r=(.24+.62*k.y)*(.24+.87*(1.-t));
       float a=(1.-smoothstep(r-.49/s,r+.49/s,d.z))*step(t*k.z*1.65,d.w);
       return mix(pPaper,pInk,pSat(a+.28*edge(uv,.9)));`],
    ['pen-wash','Pen and wash','ink watercolor',
      'Fine pen lines hold the shapes together while a broad wash carries the light. The two layers can wander slightly apart.',
      'Watch where the wash crosses the roof outline.',
      'Excess offset looks like a misplaced layer.',
      'Combine brown pen lines with a loose wash. Preserve the cottage corners and check that the wash escapes an occasional contour.',
      [['Pen weight',73,'Deepen the outlines'],['Wash color',60,'Bring back local colors'],['Drift',42,'Offset the wash']],
      `vec3 a=soft(pWarp(uv,10.*k.z)+px*k.z*vec2(4.,2.),1.8);
       a=mix(vec3(1.,.84,.58)*lum(a),a,k.y);
       return mix(mix(pPaper,a,.74),vec3(.2,.095,.037),pSat((.24+k.x*1.34)*edge(uv,1.)))+.045*g;`]
  ]);

  group('Paint & paper', [
    ['watercolor','Watercolor','watercolor',
      'The paper seems to shine through the color. A transparent wash lets a bright sheet supply the lights, with stronger pigment along drying edges.',
      'Compare the pale tower with the deeper color just inside the coastline.',
      'Here the dark rims follow image edges. They approximate a drying wash.',
      'Use translucent watercolor on warm white paper. Keep the red roof recognizable and check that pale areas show through while the wash gathers at the coast.',
      [['Dilution',38,'Expose the bright sheet'],['Tidelines',58,'Deepen the wash edges'],['Granulation',50,'Break pigment into flecks']],
      `vec2 q=pWarp(uv,2.4);
       vec3 a=pColor(soft(q,1.35),1.2);
       float f=noise(p*.06)+noise(p*.012)-1.;
       float t=.99-.6*k.x+f*.23+k.z*(g*.32+noise(p*.42)*.33-.16);
       return mix(pPaper,a,t)-k.y*.32*edge(q,1.7)+g*.032;`],
    ['wet-wash','Wet-on-wet watercolor','watercolor',
      'Colors leak across a soft, cloudy boundary. A damp sheet lets neighboring washes travel into one another.',
      'Follow the roof color into the sky as you increase spread.',
      'The spread is a static distortion. Real washes change as water evaporates.',
      'Paint wet into wet with cloudlike boundaries. Keep the tower in its original position and check the roof bleeds into the sky while its peak remains legible.',
      [['Spread',64,'Soften adjacent washes'],['Flow',61,'Bend the boundary'],['Pigment',69,'Saturate the pools']],
      `vec2 q=pWarp(uv,6.*k.y)+px*pFlow(p*.028)*18.*k.y;
       float f=noise(p*.021);
       vec3 a=mix(soft(q,.9+4.*k.x),soft(q+px*vec2(4.,-4.),1.8),.28);
       return mix(pPaper,pColor(a,1.28),(.42+.7*k.z)*(.71+.4*f))+.05*g;`],
    ['dry-brush','Dry brush','watercolor brush',
      'Broken streaks make the sea sparkle. A brush carrying little paint skims across the paper texture and leaves gaps.',
      'Look for narrow white skips across the waves.',
      'Strong skips can look like scratches on smooth walls.',
      'Drag a dry brush across the sea. Preserve the wave direction and check that short slivers of paper interrupt the water.',
      [['Bristle drag',54,'Stretch the gaps'],['Dryness',58,'Expose more paper'],['Stroke angle',52,'Rotate the brush']],
      `float t=1.6*(k.z-.5);
       vec2 a=vec2(cos(t),sin(t));
       float n=noise(vec2(dot(p,a)*(.24-.213*k.x),dot(p,vec2(-a.y,a.x))*.67));
       float holes=smoothstep(.86-.48*k.y,1.02-.46*k.y,n+.21*g);
       return mix(pColor(soft(pWarp(uv,1.7),.7),1.3),pPaper,holes*.84)+.05*g;`],
    ['gouache','Gouache','watercolor',
      'Light colors look solid even over deep shadows. Opaque gouache can cover earlier layers and leave a matte surface.',
      'Compare the broad matte cliff faces with the bright roof trim.',
      'Grouping the tones too much removes gentle changes in light.',
      'Cover the scene in opaque gouache shapes. Keep the roof red and check that bright accents read as solid painted marks.',
      [['Flat shapes',63,'Simplify tonal steps'],['White mix',36,'Lighten opaque colors'],['Brush width',37,'Broaden uneven edges']],
      `vec2 q=pWarp(uv,k.z*5.);
       vec3 a=pColor(soft(q,k.z*3.2),1.15);
       a=mix(a,pLevels(a,5.),.92*k.x);
       return mix(a,pPaper,.38*k.y)+g*.044;`],
    ['oil','Blended oils','oil brush',
      'Neighboring colors merge into sweeping transitions. Slow-drying oils allow a painter to work back into the wet paint.',
      'Watch short stretches of roof red pull into the nearby paint.',
      'Long strokes may smear the railings into a single stripe.',
      'Blend wet oil colors in broad sweeps. Keep the rocks in place and verify that the larger color transitions soften while roof details remain.',
      [['Stroke length',43,'Pull color farther'],['Blend',67,'Mix adjacent strokes'],['Color body',60,'Enrich the pigment']],
      `float t=5.*noise(p*.008);
       vec2 s=px*vec2(cos(t),sin(t))*(1.+12.*k.x);
       vec3 a=soft(uv,1.2)*.34+.23*(soft(uv+s,1.6)+soft(uv-s,1.6))+.2*soft(uv+.5*s,1.3);
       return pColor(mix(c,a,k.y),.56+1.25*k.z)*vec3(1.,.959,.86)+g*.032;`],
    ['impasto','Impasto','impasto oil',
      'Paint seems to stand proud of the surface. Thick deposits catch the light along one ridge and shade the opposite side.',
      'Move the light across the raised dabs in the sky.',
      'These highlights come from simulated paint relief. The 3D geometry stays smooth.',
      'Build thick impasto dabs across sky and rocks. Keep the scene lighting fixed and check the paint ridges catch a separate raking light.',
      [['Dab size',40,'Widen paint deposits'],['Relief',60,'Raise the ridges'],['Light angle',30,'Turn the surface highlights']],
      `float angle=1.9*noise(p*.009);
       vec4 d=pDab(p,vec2(2.6,1.)*(2.+6.*k.x),.55);
       vec2 delta=(uv-d.xy)*res;
       float shade=dot(delta/(length(delta)+1.),vec2(cos(k.z*4.71),sin(k.z*4.71)));
       float rim=smoothstep(.16,.52,d.z)*shade+.18*sin(delta.y*3.+angle);
       vec3 a=mix(c,soft(d.xy,1.35),.71);
       return pColor(a,1.17)+k.y*(.43*rim+.13*pow(max(0.,rim),4.))+.09*(d.w-.5);`],
    ['knife','Palette knife','brush impasto',
      'Hard, broad swipes replace the smaller facets. A flat blade can deposit a slab of paint and leave a straight lip.',
      'Watch the cliffs break into overlapping angular patches.',
      'A palette knife is the tool. Impasto describes thickness and can also come from a brush.',
      'Lay down broad, angled slabs with a palette knife. Preserve the cliff profile and verify the strokes have straight edges with a thin light lip.',
      [['Blade width',36,'Broaden the flat swipes'],['Tilt',54,'Rotate the knife'],['Lip',58,'Catch a line of light']],
      `float t=2.4*k.y-1.;
       vec2 a=vec2(cos(t),sin(t));
       mat2 m=mat2(a,vec2(-a.y,a.x));
       vec2 size=vec2(3.3,1.)*(3.+11.*k.x);
       vec2 tile=(p*m)/size;
       tile.x+=hash(vec2(floor(tile.y),9.));
       vec2 f=fract(tile);
       vec3 b=soft(uv+px*(m*((.5-f)*size)),1.6);
       return mix(c,b,.72)+.16*(hash(floor(tile))-.5)+k.z*.44*(1.-smoothstep(.0,.21,f.y));`],
    ['glaze','Glazing','glaze oil',
      'A thin color layer deepens the shadows while details underneath remain visible. Glazing modifies the light returning from a lighter layer.',
      'Compare the tinted tower shadows with the bright wall.',
      'The preview multiplies colors. Actual pigments absorb different wavelengths.',
      'Glaze a light underpainting with transparent color. Preserve the wall texture and verify shadow color deepens without covering the earlier marks.',
      [['Glaze hue',28,'Shift from amber to blue'],['Layers',73,'Deepen the transparent coat'],['Light reserve',61,'Leave highlights bare']],
      `vec3 tint=mix(vec3(1.,.55,.18),vec3(.18,.52,.99),k.x);
       vec3 a=mix(c,pPaper,.21);
       return a*pow(tint,vec3(k.y*1.6*(1.-k.z*smoothstep(.28,.92,v))))+.023*g;`],
    ['scumble','Scumbling','scumble glaze',
      'Pale, broken color veils the darker paint. Scumbling lays a lighter layer over an existing tone, letting earlier marks peek through.',
      'Watch pale flecks settle across the darker pines.',
      'Too much pale coverage makes every object appear equally distant.',
      'Scumble pale cool paint over the darker rocks. Preserve their dark base and check that patches of the first layer show through.',
      [['Coverage',53,'Lay on more pale paint'],['Breakup',71,'Expose uneven islands'],['Coolness',70,'Shift ivory toward blue']],
      `float f=noise(p*vec2(.055,.16))+.45*g+.47*noise(p*.36)-.73;
       float w=pSat(k.x*.92+k.y*f*1.45);
       vec3 a=mix(pPaper,vec3(.74,.87,1.),k.z);
       return mix(c*.87,max(c,a),w*.81);`],
    ['sgraffito','Sgraffito','brush',
      'Incised lines reveal a second color. Scratching through an upper coat exposes the contrasting layer beneath it.',
      'Trace bright cuts along the tower and pine silhouettes.',
      'The automatic cuts follow existing edges. They cannot invent new drawn details.',
      'Scratch through an indigo coat to reveal a warm layer. Keep the island silhouette intact and check for tapering bright cuts along its edge.',
      [['Cut width',37,'Widen scratches'],['Continuity',65,'Join broken cuts'],['Undercoat',72,'Shift exposed paint to gold']],
      `vec2 q=pWarp(uv,1.7);
       float a=edge(q,.5+2.6*k.x)*smoothstep(.67-.75*k.y,.98-.65*k.y,noise(p*.085)+g*.18);
       return mix(vec3(.045,.07,.17)+c*vec3(.27,.34,.43),mix(pPaper,vec3(1.,.63,.18),k.z),pSat(a*1.8))+.044*g;`]
  ]);

  group('Light & tradition', [
    ['grisaille','Grisaille','grisaille',
      'The island feels carved from one material. Grisaille uses differences in light and dark to model forms within a narrow palette.',
      'Read the rounded tower from its gray values alone.',
      'Different colors of equal brightness may merge into one shape.',
      'Paint a grisaille study. Keep the contours unchanged and verify that the tower still feels round with almost no color.',
      [['Stone tint',48,'Shift cool gray toward warm'],['Modeling',59,'Separate lights from shadows'],['Dark floor',21,'Lighten the deepest gray']],
      `float t=pSat((v-.48)*(.65+k.y)+.48);
       vec3 a=mix(vec3(.71,.84,1.),vec3(1.,.82,.64),k.x);
       return mix(.28*k.z*a,a,t)+.028*g;`],
    ['chiaroscuro','Chiaroscuro','chiaroscuro',
      'Light and shadow make a flat image feel solid. Chiaroscuro uses clear value contrasts to model the turn of a surface.',
      'Watch where the bright side of the tower gives way to shade.',
      'Pushing the dark and light values too far flattens the transitions that describe volume.',
      'Model the tower with chiaroscuro. Keep the original direction of light and verify that a middle tone bridges the bright and dark sides.',
      [['Contrast',68,'Separate light and shadow'],['Pivot',56,'Move the middle tone'],['Light warmth',62,'Warm the illuminated planes']],
      `float b=.27+.49*k.y;
       float t=mix(v,smoothstep(b-.32,b+.32,v),k.x);
       vec3 a=mix(vec3(.06,.046,.048),mix(vec3(1.),vec3(1.,.78,.49),k.z),t);
       return a+.57*(c-v)*(.24+t);`],
    ['tenebrism','Tenebrism','tenebrism chiaroscuro',
      'A few details emerge from near-black surroundings. Tenebrism concentrates the light so attention falls on a small part of the picture.',
      'Sweep the bright area across the tower and away from the trees.',
      'The light is attached to the frame. It can miss the tower after you orbit.',
      'Isolate the tower in a pool of warm light. Preserve its proportions and check that most of the landscape disappears into darkness.',
      [['Pool position',36,'Move the light across the frame'],['Pool size',61,'Reveal more surroundings'],['Darkness',76,'Suppress the unlit scene']],
      `vec2 d=(uv-vec2(.1+.8*k.x,.57))*vec2(res.x/res.y,1.);
       float spot=1.-smoothstep(.01,.17+.63*k.y,length(d));
       float t=(1.-k.z)*.46+spot*1.35;
       return vec3(.034,.021,.022)+t*c*vec3(1.25,1.04,.71)*smoothstep(.08,.72,v);`],
    ['sfumato','Sfumato','sfumato',
      'An edge seems to dissolve into smoke. Sfumato replaces abrupt contours with gradual tonal changes, especially where forms meet shadow.',
      'Look for softened pine edges against the darker slopes.',
      'Selective blur suggests the transition but cannot reproduce many hand-painted layers.',
      'Use smoky sfumato around the shaded forms. Keep the large light shapes clear and verify the pines dissolve gently into shadow.',
      [['Softness',68,'Widen transitions'],['Shadow veil',57,'Darken the midtones'],['Edge loss',72,'Dissolve strong contours']],
      `vec3 a=mix(c,soft(uv,1.+3.1*k.x),k.z*(1.-.4*v));
       a=mix(a,soft(uv,3.8),.16*k.x);
       return pow(max(pColor(a,.57),vec3(.0)),vec3(1.+k.y*1.55))*vec3(1.,.89,.71)+vec3(.047,.036,.03);`],
    ['haboku','Haboku · splashed ink','haboku',
      'The island emerges from spreading patches of ink. In this Japanese technique, dark ink enters a damp pale wash, dissolving fine contours.',
      'Follow black pools as they merge beneath the treetops.',
      'A displaced wash suggests the diffusion. Calligraphic choices still require drawn strokes.',
      'Suggest a haboku landscape with dark ink spreading into pale wet washes. Keep the island mass and verify it reads without a hard outline.',
      [['Bleed',51,'Diffuse the ink'],['Dark pools',53,'Enlarge dense patches'],['Bare paper',57,'Clear the lighter washes']],
      `vec2 q=pWarp(uv,4.+10.*k.x)+px*13.*k.x*pFlow(p*.017);
       float f=noise(p*.041)-.5;
       float t=lum(soft(q,.9+3.1*k.x))+.23*f+.039*g;
       float a=.54*(1.-smoothstep(.05,.99-.41*k.z,t));
       float b=.77*(1.-smoothstep(.31*k.y,.28+.36*k.y,t));
       return mix(pPaper,vec3(.055,.058,.056),pSat(a+b))+.028*g;`],
    ['boneless','Boneless color · mogu','mineral',
      'Soft blue and green masses meet without enclosing lines. This study borrows the mineral palette and contour-free washes of a landscape by Wu Guxiang.',
      'Watch the cliffs shift from blue to green without an ink border.',
      'These colors refer to one Chinese fan painting. Mogu describes how the forms are made.',
      'Build cliffs from overlapping azurite-blue and malachite-green washes. Preserve the island shape and check that color alone separates the slopes.',
      [['Green wash',56,'Shift blue slopes toward green'],['Soft boundary',45,'Merge neighboring washes'],['Gold tint',46,'Warm the pale passages']],
      `vec2 q=pWarp(uv,2.);
       vec3 a=soft(q,3.6*k.y);
       float l=lum(a)+.082*(noise(p*.035)-.5);
       vec3 mid=mix(vec3(.07,.37,.69),vec3(.17,.67,.39),pSat(k.x+1.9*(a.g-a.b)));
       return pTones(l,vec3(.055,.15,.28),mid,mix(pPaper,vec3(.91,.70,.34),k.z))+.045*g;`],
    ['rinpa','Rinpa-inspired screen','waves',
      'Flowing lines bind the water into a decorative pattern. This study borrows the wave motif and gold leaf of a Japanese folding screen.',
      'Look for curving hairlines on blue passages against the gilded ground.',
      'The screen motif follows color, so sky and water can share a pattern. This is one decorative reference.',
      'Use a gold screen ground and flowing ink wave patterns. Preserve the island placement and check the water reads as repeated curved lines.',
      [['Gold ground',71,'Expand the gilded areas'],['Wave spacing',45,'Open the curved lines'],['Ink',68,'Darken the wave strokes']],
      `float wave=pLines(p.y+8.*sin(p.x*.027+sin(p.y*.035)),3.+7.*k.y,.65);
       float blue=smoothstep(.03,.24,c.b-c.r);
       vec3 a=pTones(v,pInk,vec3(.13,.41,.42),pPaper);
       float mask=smoothstep(.91-.38*k.x,1.06-.30*k.x,v);
       vec3 gold=vec3(.91,.68,.26)+.075*(noise(p*.024)+g);
       return mix(a,gold,mask)*(1.-wave*k.z*blue*(1.-mask));`],
    ['illumination','Lapis and gold illumination','lapis',
      'Gold ornament stands out against deep blue. An illuminated Persian manuscript opening from 1431–32 supplies this palette and the idea of an enclosing border.',
      'Compare gold accents on the roof with the tiny border rosettes.',
      'The landscape and rosettes are invented. The historical example frames text.',
      'Frame the landscape in lapis blue with a narrow gold floral border. Keep the view unobstructed and check that gold repeats inside the scene.',
      [['Gold accents',48,'Expand bright details'],['Border',42,'Widen the decorated frame'],['Ornament',61,'Repeat smaller rosettes']],
      `vec2 r=min(uv,1.-uv)*res;
       float d=min(r.x,r.y), w=7.+32.*k.y;
       float axis=r.x<r.y?p.y:p.x;
       vec2 q=vec2(fract(axis/w*(.52+k.z))-.5,d/w-.5);
       float rose=abs(length(q)-.21-.071*cos(6.*atan(q.y,q.x+.0001)));
       vec3 gold=vec3(.99,.78,.32)+.067*g, blue=vec3(.045,.15,.38);
       float mask=smoothstep(.95-.41*k.x,1.06-.37*k.x,v)+edge(uv,.72)*.72;
       if(d<w)mask=1.-smoothstep(.018,.075,min(rose,min(d/w,1.-d/w)));
       return mix(d<w?blue:blue*(.42+1.25*v),gold,pSat(mask));`],
    ['romanticism','Romantic storm light','romanticism',
      'Nature seems to dwarf the buildings. Romantic landscapes often stress its power. A narrow break in a storm makes the tower feel exposed.',
      'Move the shaft of light until it catches the island.',
      'The storm is a painted veil. Romanticism also encompasses quiet and intimate subjects.',
      'Stage a Romantic storm over the island. Preserve the shoreline and check that one diagonal opening in the cloud catches the tower.',
      [['Storm',62,'Deepen the cloud shadow'],['Opening',47,'Move the break in the cloud'],['Sunlight',72,'Warm the light shaft']],
      `float f=noise(p*.01)+.4*noise(p*.033)+.13*noise(p*.08)-.75;
       float stripe=abs(uv.x+.39*(uv.y-.54)-k.y+.083*f);
       float shaft=1.-smoothstep(.015,.27,stripe);
       float t=1.-k.x*(.97-.36*f)+.77*shaft;
       vec3 a=pColor(c,.54)*t*vec3(.79,.89,1.);
       return a+vec3(1.,.65,.24)*k.z*shaft*(.17+.54*v)+.067*f;`],
    ['nocturne','Nocturne','night',
      'Air and water seem to merge. A nocturne can suggest evening through close tones, as in Whistler’s view of the Thames.',
      'Watch the horizon fade as the tower keeps a few pale accents.',
      'Close values obscure navigation cues. The blue palette here is an interpretation.',
      'Turn the coast into a blue nocturne. Preserve the silhouette and verify that sky and sea nearly merge while a few lights stand out.',
      [['Blue depth',67,'Deepen the night color'],['Haze',65,'Bring the tones together'],['Glints',49,'Bring back tiny lights']],
      `float t=mix(lum(soft(uv,2.4*k.y)),.52,k.y*.55);
       vec3 a=mix(vec3(.018,.048,.15),mix(vec3(.71,.86,.92),vec3(.21,.42,.55),k.x),t);
       return a+vec3(.91,.59,.19)*k.z*smoothstep(.77,.98,v)+.032*g;`]
  ]);

  group('Modern painting', [
    ['impressionism','Impressionism','impressionism-art-and-modernity',
      'The light seems to flicker. Short, separate strokes let small color changes describe an instant of outdoor light.',
      'Compare warm and cool flecks across the sea and sky.',
      'Large dabs swallow details. The strokes in this preview stay fixed on the screen as you orbit.',
      'Suggest bright outdoor light with short broken strokes and cool shadows. Preserve the island profile and check that the water shimmers at a distance.',
      [['Stroke size',43,'Broaden the dabs'],['Broken color',67,'Split warm and cool strokes'],['Sunlight',49,'Lift the surface colors']],
      `vec4 d=pDab(p,vec2(1.87,1.)*(2.+6.*k.x),.43);
       vec3 a=mix(c,soft(d.xy,1.35),.78);
       a+=vec3(.39,.19,-.31)*(d.w-.5)*k.y+.047*sin(d.z*7.);
       return mix(pColor(a,1.24),vec3(1.,.945,.84),k.z*.44)+.054*g;`],
    ['pointillism','Pointillism','neo',
      'Dots stay separate up close and suggest a shared color from afar. Pointillism names the dot shape within Neo-Impressionism.',
      'Step back and see whether the differently colored sky dots merge.',
      'Too much bare ground keeps the dots visually separate.',
      'Rebuild the view with distinct painted dots. Preserve the large color masses and check that the tower reappears when the picture is small.',
      [['Dot scale',32,'Enlarge individual marks'],['Coverage',73,'Close gaps between dots'],['Color split',68,'Separate neighboring hues']],
      `float s=3.+6.*k.x;
       vec4 d=pDab(p,vec2(s),.08);
       vec3 a=soft(d.xy,1.);
       vec3 tint=cos(vec3(0.,2.094,4.189)+6.28*d.w);
       float r=.22+.47*k.y;
       return mix(mix(pPaper,c,.55),pColor(a,1.21)+tint*.29*k.z,1.-smoothstep(r-.46/s,r+.46/s,d.z));`],
    ['divisionism','Divisionism','neo',
      'Separate strands of different hues do the mixing at viewing distance. Divisionism describes the color strategy, so even long strokes can use it.',
      'Look for alternating orange and blue strands along the water.',
      'Strong separation can change the perceived color of the roof.',
      'Split local colors into long complementary strokes. Keep the sky and sea distinct and check the strands blend at thumbnail size.',
      [['Strand length',51,'Stretch colored marks'],['Color distance',74,'Separate opposites'],['Direction',55,'Rotate the strands']],
      `vec4 d=pDab(p,vec2(4.+21.*k.x,2.4),2.*k.z-.8);
       vec3 a=mix(c,soft(d.xy,.9),.63);
       vec3 splitColor=vec3(.26,.066,-.33)*(step(.5,d.w)*2.-1.);
       return a+k.y*splitColor+.094*cos(d.z*6.2)+.04*g;`],
    ['fauvism','Fauvism','fauvism',
      'Color feels independent of the object. Fauvist painters used intense unexpected hues so adjacent color patches could shape the composition.',
      'See whether violet shadows still read as shadow against orange slopes.',
      'Saturated colors of similar brightness can merge in grayscale.',
      'Give the cliffs violet shade and orange light with vivid cyan water. Preserve the silhouettes and check the cliffs still separate when viewed in grayscale.',
      [['Color freedom',86,'Leave natural hues behind'],['Heat',48,'Shift slopes from pink to orange'],['Brush size',44,'Broaden color patches']],
      `vec4 d=pDab(p,vec2(1.,1.5)*(2.+7.*k.z),.27);
       vec3 a=mix(c,soft(d.xy,1.25),.67);
       vec3 hot=mix(vec3(.92,.08,.42),vec3(1.,.56,.024),k.y);
       vec3 mid=mix(hot,vec3(.0,.68,.94),smoothstep(.0,.15,a.b-a.r));
       vec3 b=pTones(lum(a),vec3(.28,.019,.41),mid,vec3(1.,.91,.37));
       return mix(a,b,k.x)+.14*(d.w-.5);`],
    ['expressionism','Expressionism','expressionism',
      'The view seems unsettled. Expressionist distortion can bend familiar forms and set clashing colors against one another to convey emotion.',
      'Watch for a kink in the tower and acidic bands in the sky.',
      'Strong distortion makes architectural proportions unreliable.',
      'Bend the coast into uneasy angles with sour yellow lights and purple shadows. Preserve the tower as the focal point and check it remains recognizable.',
      [['Distortion',52,'Kink straight contours'],['Color clash',68,'Push purple against yellow'],['Dark strokes',59,'Strengthen angular edges']],
      `vec2 q=uv+.115*k.x*vec2(abs(fract(uv.y*3.3)-.5)-.25,abs(fract(uv.x*4.4)-.5)-.25);
       vec3 a=soft(q,1.);
       vec3 b=pTones(lum(a),vec3(.17,.015,.27),vec3(.94,.16,.08),vec3(.82,1.,.15));
       return mix(a,b,k.y)*(1.-k.z*edge(q,2.4))+.09*g;`],
    ['nabis','Nabis decorative painting','the-nabis-and-decorative-painting',
      'The island and sky begin to share one surface. Decorative patterns crossing forms can weaken the distinction between subject and background.',
      'Follow the leaf-like repeats from the ground into the sky.',
      'Too much repetition makes the boat hard to pick out.',
      'Compress the coast into muted decorative shapes with repeated leaf motifs. Keep the arrangement and verify the pattern connects sky and land.',
      [['Motif size',45,'Enlarge the leaf repeats'],['Pattern',66,'Deepen the surface ornament'],['Flatness',70,'Reduce modeled shading']],
      `vec2 q=p/(9.+28.*k.x);
       q.x+=.5*mod(floor(q.y),2.);
       vec2 f=fract(q)-.5;
       float leaf=1.-smoothstep(.12,.17,length(vec2(abs(f.x)-.16+f.y*.35,f.y*.58)));
       vec3 a=soft(uv,2.);
       vec3 b=mix(vec3(.34,.38,.23),vec3(.87,.64,.41),smoothstep(.36,.7,lum(a)));
       b=mix(b,vec3(.42,.56,.58),smoothstep(.01,.19,a.b-a.r));
       return mix(a,b,k.z)+k.y*leaf*vec3(.19,.12,-.06)+.071*g;`],
    ['cubism','Analytic Cubism','cubism',
      'Familiar forms fracture into overlapping planes. Analytic Cubism questioned the idea that a picture has to show one fixed viewpoint.',
      'Look for discontinuities where an angled plane cuts across the tower.',
      'The preview offsets fragments of one view. It cannot reveal the back of an object.',
      'Fragment the island into ocher and gray planes. Preserve a trace of the upright tower and check that some edges continue across displaced facets.',
      [['Plane scale',53,'Broaden angular facets'],['Displacement',54,'Shift neighboring fragments'],['Earth palette',81,'Reduce color to ocher and gray']],
      `vec4 d=pDab(p,vec2(1.,1.58)*(13.+49.*k.x),.32);
       vec2 q=uv+(d.xy-uv)*k.y*.93;
       vec3 a=soft(q,1.35);
       vec3 b=pTones(lum(a),vec3(.12,.113,.1),vec3(.61,.51,.34),vec3(.91,.87,.74));
       return mix(a,b,k.z)+.32*(d.w-.5)+.2*(d.z-.42)-.25*edge(q,1.35);`],
    ['futurism','Futurist motion','futurism',
      'Even a fixed tower seems to rush sideways. Fragmented surfaces and repeated shapes borrow the Futurists’ interest in energy and movement.',
      'Follow the staggered copies of the roof toward the edge.',
      'This is a fixed graphic echo. It does not record an object’s actual motion.',
      'Convey speed with diagonal fragments and repeated roof contours. Keep the island anchored and check the direction of travel reads in a still.',
      [['Stride',46,'Spread apart the echoes'],['Repetition',71,'Strengthen the copies'],['Diagonal',53,'Tilt the motion path']],
      `vec2 dir=vec2(1.,k.z*1.6-.6);
       vec2 s=dir*(.006+.052*k.x);
       float f=fract((uv.x-.67*uv.y)*11.);
       vec3 a=src(uv-s*f)+src(uv-s*(1.+f))+src(uv-s*(2.+f));
       return pColor(mix(c,a/3.,k.y),1.56)+.19*(f-.5)-.25*k.y*edge(uv-s,1.3);`],
    ['neoplasticism','Neoplasticism','geometric-abstraction',
      'The scene becomes a balance of horizontal and vertical divisions. Neoplasticism uses black lines, primary colors and neutral areas in an abstract composition.',
      'Look for a blue block where the broadest stretch of water was.',
      'This grid still samples a real scene. Historical Neoplasticism dispensed with recognizable subjects.',
      'Abstract the coast into unequal rectangular spans and primary color blocks. Keep the broad land and sea balance and check the grid uses only right angles.',
      [['Block size',54,'Enlarge rectangles'],['Black bars',49,'Thicken the divisions'],['Abstraction',88,'Replace detail with solid fills']],
      `vec2 size=vec2(1.3,1.)*(18.+74.*k.x);
       vec2 w=p/size;
       vec2 i=floor(w);
       vec2 f=fract(w);
       vec2 delta=.26*sin(i*vec2(3.13,2.12)+1.);
       vec2 prev=.26*sin((i-1.)*vec2(3.13,2.12)+1.);
       vec2 next=.26*sin((i+1.)*vec2(3.13,2.12)+1.);
       vec2 dist=min(abs(f-delta),min(abs(f+1.-prev),abs(f-1.-next)))*size;
       i+=step(1.+next,f)-step(f,delta);
       vec3 a=soft((i+.5)*size*px,3.8);
       vec3 b=a.b>a.r+.13?vec3(.065,.19,.68):a.r>a.g+.07?vec3(.84,.09,.045):lum(a)<.46?vec3(.99,.78,.08):pPaper;
       return mix(vec3(.062),mix(c,b,k.z),smoothstep(.21+4.*k.y,1.13+4.*k.y,min(dist.x,dist.y)));`],
    ['color-field','Color field painting','abstract-expressionism',
      'Broad color areas become the subject. Color field painting invites attention to the scale and interaction of color itself.',
      'Watch the horizon spread into a soft boundary between two fields.',
      'High abstraction intentionally removes most landmarks. Reduce it to find the original scene.',
      'Simplify the view into broad luminous fields of color. Preserve the main horizontal division and check that fine outlines no longer dominate.',
      [['Abstraction',86,'Merge the scene into fields'],['Transition',44,'Soften the field boundary'],['Upper color',63,'Shift the upper field toward coral']],
      `float t=.02+.26*k.y;
       float f=smoothstep(.48-t,.48+t,uv.y+.044*(noise(p*.035)-.5));
       vec3 a=mix(vec3(.073,.135,.38),mix(vec3(.92,.67,.19),vec3(.93,.22,.21),k.z),f);
       return mix(c,a,k.x)+k.x*(lum(soft(uv,4.8))-.55)*.34+.055*g;`],
    ['action','Action painting','abstract-expressionism',
      'Sweeps of paint compete with the image beneath. Action painting draws attention to the physical gestures that made the marks.',
      'Trace a single looping sweep across the sky and sea.',
      'These paths are generated. They suggest a gesture without recording the painter’s physical motion.',
      'Overlay sweeping arcs and drops of contrasting paint. Keep some original coastline visible and check that a gesture can be followed across multiple objects.',
      [['Reach',57,'Increase the sweep amplitude'],['Paint load',47,'Thicken the gestures'],['Density',62,'Layer more arcs']],
      `vec3 a=mix(c,pPaper,.22);
       for(int i=0;i<8;i++){
         float j=float(i);
         float t=uv.x*6.28+j;
         float path=.49+.24*cos(j*2.7)+(.09+.26*k.x)*sin(t*(1.+.23*j));
         float d=abs(uv.y-path)*res.y;
         float w=(.6+6.*k.y)*(.74+.52*sin(j+4.*t));
         float mask=(1.-smoothstep(w,w+1.6,d))*smoothstep(j-1.,j+1.,k.z*8.);
         a=mix(a,mix(pInk,vec3(.94,.38,.09),step(.51,cos(j))),mask);
       }
       float dotSeed=hash(floor(p/6.));
       float drop=(1.-smoothstep(.06,.13+.26*k.y,length(fract(p/6.)-.5)))*step(1.-.084*k.z,dotSeed);
       return mix(a,pPaper,drop)+.05*g;`],
    ['symbolism','Symbolist landscape','symbolism',
      'A glow can turn the tower into a sign of hope or warning. Symbolist painting gives a visible form to an idea or feeling.',
      'Compare how the red roof reads inside a gold halo and a violet one.',
      'The halo is an invented metaphor fixed to the frame. A symbol needs context to communicate.',
      'Treat the beacon as a symbol of refuge. Preserve the silhouette and verify a single luminous halo draws attention through the dark landscape.',
      [['Halo height',90,'Place the circle over the roof'],['Radius',31,'Enlarge the emblem'],['Hue',36,'Shift from gold to violet']],
      `float d=length((uv-vec2(.5-.178*res.y/res.x,.2+.72*k.x))*vec2(res.x/res.y,1.));
       float r=.064+.25*k.y;
       vec3 a=pTones(v,vec3(.07,.025,.11),vec3(.18,.16,.39),vec3(.78,.51,.63));
       vec3 b=mix(vec3(1.,.73,.19),vec3(.57,.31,1.),k.z);
       float f=.48*(1.-smoothstep(r*.92,r*1.04,d))+.76*exp(-abs(d-r)*243.);
       return mix(a,b,pSat(f*(.35+v)))+.035*g;`]
  ]);
})();
