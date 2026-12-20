// Material cues on the same live island. These are display shaders, not manufacturing processes.
(() => {
  const sources={
    cy:['Getty · Atlas of Photographic Processes, Cyanotype','https://www.getty.edu/conservation/publications_resources/pdf_publications/pdf/atlas_cyanotype.pdf#page=4'],
    salt:['Getty · Atlas of Photographic Processes, Salt print','https://www.getty.edu/conservation/publications_resources/pdf_publications/pdf/atlas_saltprint.pdf#page=10'],
    pt:['National Gallery of Art · A Subtle Beauty, platinum photographs','https://www.nga.gov/exhibitions/subtle-beauty-platinum-photographs-collection'],
    sab:['MoMA · The Sabattier effect','https://assets.moma.org/documents/moma_press-release_387011.pdf#page=1'],
    stone:['The Met · Byzantine mosaic tesserae','https://www.metmuseum.org/art/collection/search/708074'],
    glass:['V&A · Stained glass','https://www.vam.ac.uk/articles/stained-glass-an-introduction'],
    wood:['The Met · Ince and Mayhew, marquetry commode','https://www.metmuseum.org/art/collection/search/203852'],
    wire:['The Met · Cloisonné enamel','https://www.metmuseum.org/art/collection/search/40705'],
    woven:['V&A · What is tapestry?','https://www.vam.ac.uk/articles/what-is-tapestry'],
    stitch:['Royal School of Needlework · Cross stitch','https://rsnstitchbank.org/stitch/cross-stitch'],
    wax:['UNESCO · Indonesian Batik','https://ich.unesco.org/en/RL/batik-of-indonesia-a-living-tradition-00170'],
    quilt:['V&A · Quilting and patchwork','https://www.vam.ac.uk/articles/an-introduction-to-quilting-and-patchwork']
  };
  function group(title,rows){
    for(const entry of rows){
      entry[8]='vec2 q=uv*res; float v=lum(c);\n'+entry[8].replace(/#[\da-f]{6}/gi,hex=>
        'vec3('+hex.slice(1).match(/../g).map(s=>(parseInt(s,16)/255).toFixed(4)).join(',')+')');
    }
    addStyles(title,sources,rows);
  }
  addGLSL('material',`
    float fibre(vec2 q){
      return (noise(q*vec2(.13,.96))-.5)*.62+(hash(floor(q))-.5)*.64;
    }
    float grainLine(vec2 q,float turn,float pitch){
      vec2 n=vec2(cos(turn),sin(turn));
      float a=dot(q,n),b=dot(q,vec2(-n.y,n.x));
      return sin(a/pitch+3.*noise(vec2(a*.016,b*.003))+noise(vec2(a*.11,b*.019)));
    }
    // Return the chosen cell site and the gap between the two closest distances.
    vec3 pane(vec2 p){
      vec2 base=floor(p),site=base;
      float first=9.,second=9.;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 i=base+vec2(float(x),float(y));
        vec2 point=i+.17+.66*vec2(hash(i),hash(i+37.));
        float d=distance(point,p);
        if(d<first){second=first;first=d;site=point;}
        else if(d<second)second=d;
      }
      return vec3(site,second-first);
    }
    vec3 satColor(vec3 b,float saturation){
      return clamp(mix(vec3(lum(b)),b,saturation),0.,1.);
    }
    float crossMark(vec2 f,float thickness){
      float a=abs(abs(f.x)-abs(f.y));
      return 1.-smoothstep(thickness*.42,thickness,a);
    }
  `);
  group('Photographic processes',[
    ['cyanotype','Cyanotype','cy',
      'Pale paper carries the highlights while a single Prussian blue image supplies the darks. Removing competing hues ties the land and sea together.',
      'Check the white tower and the deepest blue water. Raise density, then inspect the paper texture in the sky.',
      'This maps a photograph to blue. A contact photogram of an object would leave a different silhouette and contact detail.',
      'Give the island a cyanotype print character. Keep the tower pale and verify that the darkest water stays blue.',
      [['Blue density',58,'Deepen the blue deposit.'],['Paper warmth',23,'Shift the unprinted paper toward cream.'],['Fibres',39,'Reveal fine paper grain.']],
      `float t=pow(smoothstep(.04,1.,v),.68+1.55*k.x);
       vec3 sheet=mix(#fafbfc,#ffe2b7,k.y);
       return mix(#032354,sheet,t)+fibre(q)*.21*k.z;`],
    ['salt-print','Salted paper print','salt',
      'A warm image appears embedded in the paper. Soft edges and a brown to reddish range suggest an early uncoated salt print.',
      'Look for a soft boundary around the roof. Compare its darkest brown with the paper beside the horizon.',
      'Toning and condition can change a real print substantially. The warmth and softness here describe one interpretation.',
      'Suggest a warm salted paper print. Compare the roof edge with a sepia tint and keep distant land distinct from the paper.',
      [['Red brown',63,'Shift dark marks from brown to russet.'],['Edge softness',41,'Diffuse small scene details.'],['Paper tooth',54,'Increase visible paper grain.']],
      `float a=lum(soft(uv,3.8*k.y));
       float t=smoothstep(.035,.99,a)*.88+.04;
       return mix(mix(#392d23,#7d3623,k.x),#fff1d2,t)+.27*k.z*fibre(q);`],
    ['platinum','Platinum print','pt',
      'A long progression of near-neutral grays can keep both dark cliffs and bright walls readable. A fine matte surface holds those values together.',
      'Check the shaded rocks while lifting the black point. Then inspect cloud separation near white.',
      'This is a tonal study. Display pixels cannot reproduce a print’s matte reflectance or establish its photographic process.',
      'Create a matte platinum-print study. Keep a broad grayscale and verify texture survives in the shadows and brightest walls.',
      [['Black lift',28,'Open the deepest tones.'],['Highlight compression',51,'Keep whites closer to the midtones.'],['Matte grain',36,'Reveal a fine restrained texture.']],
      `float t=pow(max(.0001,v),.89);
       t=mix(t,t/(1.+.47*t),k.y);
       return mix(vec3(.015+.28*k.x),#fffaf1,t)+.13*k.z*fibre(q);`],
    ['solarisation','Solarization · Sabattier effect','sab',
      'Some tones turn back toward dark while others stay positive. This partial reversal makes a familiar edge look unfamiliar.',
      'Move the reversal point through the sky and tower. Watch which highlights darken first.',
      'A tone fold and a screen contour imitate the effect. Physical re-exposure during development depends on the material and timing.',
      'Partly reverse the upper tonal range of the island. Verify that middle tones still differ from the deepest shadows.',
      [['Reversal point',47,'Choose where the tone curve turns.'],['Reversal strength',90,'Fold bright values back toward dark.'],['Edge line',40,'Add a narrow dark rim at strong edges.']],
      `float pivot=.18+.69*k.x;
       float a=mix(v,v-2.*max(v-pivot,0.),k.y);
       return vec3(.08+1.21*a-.44*k.z*edge(uv,1.1));`]
  ]);
  group('Inlay and glass',[
    ['tesserae','Tessera mosaic','stone',
      'Small pieces carry separate patches of color. Their spacing leaves a visible joint and slight changes in brightness make individual pieces stand out.',
      'Start at the waterline and increase piece size. Look for the point where a thin mast vanishes into one piece.',
      'A staggered grid cannot follow a contour as deliberately as hand-laid tesserae. Fine joints disappear at small display sizes.',
      'Build a mosaic with staggered colored tesserae. Verify the tower reads as one shape from a distance and joints remain visible close up.',
      [['Piece size',35,'Use fewer, larger pieces.'],['Joint width',25,'Expose more mortar.'],['Piece variation',38,'Vary the tone from one piece to the next.']],
      `float d=3.+25.*k.x;
       vec2 grid=q/d;
       grid.x+=.5*mod(floor(grid.y),2.);
       vec2 f=fract(grid)-.5;
       vec3 piece=soft(uv-f*d*px,log2(d)-1.4);
       float dist=(.5-max(abs(f.x),abs(f.y)))*d;
       float surface=smoothstep(.03,d*.16+.3,dist);
       float joint=1.-smoothstep(.0,.8,dist-.16*d*k.y);
       piece=satColor(piece,1.3)*(.89+.11*surface+.53*k.z*(hash(floor(grid))-.5));
       return mix(piece,#e7d8b6,joint);`],
    ['lead-glass','Leaded stained glass','glass',
      'Dark lead strips separate luminous panes. A few color changes inside each pane preserve the shapes behind the glazing.',
      'Look for the dark joins in the sky. Increase pane size, then check whether the red roof remains recognizable.',
      'Random joints can cut across important features. A designed window routes its leadwork around a drawing and responds to real backlighting.',
      'Divide the scene into luminous colored panes with dark lead joins. Preserve the lighthouse silhouette and verify bright gaps stay open.',
      [['Pane size',46,'Spread the lead network.'],['Lead width',31,'Thicken the dark joints.'],['Glass color',75,'Increase color saturation.']],
      `float d=12.+83.*k.x;
       vec3 p=pane(q/d);
       vec3 b=mix(soft(uv,1.3),soft(p.xy*d*px,2.1),.29);
       b=satColor(b,.8+1.94*k.z);
       b*=.91+.2*hash(p.xy)+.07*(noise(q*.091)-.5);
       float seam=1.-smoothstep(0.,1.4,p.z*d-(.65+5.4*k.y));
       return mix(b,#171827,max(seam,.83*edge(uv,1.+k.y)));`],
    ['marquetry','Wood veneer marquetry','wood',
      'Light and dark veneers divide the picture into cut shapes. Changing grain direction at the boundaries helps the eye separate similar browns.',
      'Look where the grain on the tower meets the sky. Reduce the turn to see which shapes now blend together.',
      'This shader assigns grain by tone. Real pieces follow a cut pattern, and a craftsman can steer the grain to describe form.',
      'Translate the scene into cut wood veneers. Turn grain between neighboring shapes and check the distant shoreline in the limited palette.',
      [['Veneer tones',39,'Introduce more steps from walnut to maple.'],['Grain turn',70,'Change the grain direction between tones.'],['Grain depth',60,'Emphasize fine bands of wood.']],
      `float count=3.+floor(k.x*8.);
       float band=floor(lum(soft(uv,1.35))*count+.5);
       float grain=grainLine(q,.24+band*k.y*1.6,1.11);
       vec3 b=mix(#33180f,#ffe1ab,band/count);
       return b*(.99+.22*k.z*grain)-.1*edge(uv,.7);`],
    ['cloisonne','Cloisonné enamel','wire',
      'Fine metallic boundaries divide pools of enamel. A bright line against saturated fields makes the compartments read as an inlaid surface.',
      'Inspect the cliff edge and the inner bands of the water. Move the glint and compare dull and bright wire.',
      'The lines trace image boundaries. They may not close or fit together as real metal strips would on a vessel.',
      'Give the island a cloisonné surface with metal divisions and saturated enamel. Verify that thin outlines remain legible on dark water.',
      [['Wire width',38,'Broaden the metal contours.'],['Enamel color',72,'Increase saturation within compartments.'],['Glint position',53,'Sweep a warm reflection across the wire.']],
      `vec3 base=soft(uv,1.7);
       float a=lum(base);
       vec3 b=satColor(base,.97+2.35*k.y);
       b=.75*b+.25*floor(b*5.+.5)/5.;
       float g=abs(fract(a*5.)-.5);
       float border=(1.-smoothstep(.01,.08+.11*k.x,g))*smoothstep(.001,.012,fwidth(a));
       float rim=max(border,edge(uv,.6+3.1*k.x));
       float shine=exp(-22.*pow(abs(uv.x+.4*uv.y-1.42*k.z),2.));
       return mix(b*.87+shine*.055,mix(#9d6022,#fff6b8,.33+.67*shine),rim);`]
  ]);
  group('Textile pictures',[
    ['tapestry','Woven tapestry','woven',
      'Colored weft builds the picture in sections. Close horizontal ribs and stepped boundaries suggest rows of woven yarn.',
      'Follow the slope of a roof. Widen the rows to see diagonal detail turn into small steps.',
      'These ribs are a screen texture. A tapestry weaver can vary direction, join methods and the handling of each color boundary.',
      'Suggest a pictorial tapestry with weft ribs and local color changes. Check whether the boat silhouette still reads between rows.',
      [['Row spacing',34,'Make individual weft rows more apparent.'],['Rib relief',57,'Darken the spaces between threads.'],['Yarn palette',44,'Increase steps per color channel.']],
      `float d=1.6+7.5*k.x;
       vec2 cell=vec2(1.33*d,d);
       vec2 f=fract(q/cell)-.5;
       vec3 b=soft(uv-f*cell*px,max(.35,log2(d)-.8));
       float n=3.+floor(12.*k.z);b=floor(b*n+.5)/n;
       float threads=.84*abs(f.y*2.)+.16*abs(f.x*2.);
       return b*(1.+k.y*(.24-.71*threads*threads))+.064*fibre(q);`],
    ['cross-stitch','Counted cross stitch','stitch',
      'Each small X occupies a counted square of cloth. Repeating the same diagonal crossing gives a textured image even with a small thread palette.',
      'Check the exposed cloth between X marks. Enlarge the stitches and follow the steps on the lighthouse roof.',
      'Fine stitches can merge or flicker in motion. The grid moves with the screen and is not a pattern with thread counts or finishing instructions.',
      'Render the scene as counted X stitches on pale linen. Verify that the cloth remains visible and the top diagonal stays consistent.',
      [['Stitch size',39,'Use larger cells.'],['Thread width',63,'Cover more of the linen.'],['Thread colors',40,'Allow more steps per color channel.']],
      `float d=4.+19.*k.x;
       vec2 f=fract(q/d)-.5;
       vec3 b=soft(uv-f*d*px,log2(d)-.9);
       float n=2.+floor(13.*k.z);
       b=floor(b*n+.5)/n;
       float cross=crossMark(f,.13+.37*k.y);
       vec3 fabric=#ede0c5+.11*fibre(q);
       float light=1.-smoothstep(0.,.11,abs(f.x+f.y));
       return mix(fabric,b*(.79+.31*light),cross);`],
    ['batik','Wax-resist batik','wax',
      'Wax keeps dye out of selected areas. A pale reserved line around colored shapes suggests that separation, with optional fine cracks where dye could seep through.',
      'Follow the pale line around the roof. Raise crack strength and inspect the finer dark marks inside it.',
      'The color regions and cracks are synthetic. Indonesian batik includes meaningful designs and varied techniques. Cracking is not a requirement.',
      'Use wax-resist boundaries around the original island shapes. Check the reserved paper-colored edges separately from any fine dye cracks.',
      [['Reserved width',43,'Broaden the undyed lines.'],['Crackle',25,'Add thin dark pathways across the cloth.'],['Indigo bias',62,'Shift dark areas toward indigo.']],
      `vec2 u=uv+px*(vec2(noise(q*.055),noise(q*.089))-.5)*3.;
       vec3 b=soft(u,1.2);
       float l=floor(lum(b)*6.+.5)/6.;
       vec3 dye=mix(mix(#632417,#10265d,k.z),#edc576,l);
       dye=mix(dye,#bc522d,smoothstep(.1,.45,b.r-b.b));
       float border=edge(u,.45+3.*k.x);
       float crack=1.-smoothstep(.004,.045,pane((q+noise(q*.31)*3.)/25.).z);
       return mix(dye,#fff3d4,border)*(1.-.84*crack*k.y)+.07*fibre(q);`],
    ['patchwork','Pieced patchwork','quilt',
      'Colored pieces meet at seam lines. Switching print and orientation from one triangular patch to the next makes the construction visible.',
      'Increase block size and follow the seam diagonally across a square. Compare the pattern in each half.',
      'Patchwork joins pieces. Quilting secures layers. This shader shows the pieced top and omits the batting, backing and stitch paths through them.',
      'Piece the existing scene from triangular cloth patches. Keep block size consistent and verify that print direction changes across seams.',
      [['Block size',33,'Use larger cloth squares.'],['Seam width',34,'Increase the visible seam.'],['Printed motif',54,'Bring out the alternating fabric stripes.']],
      `float d=8.+52.*k.x;
       vec2 f=fract(q/d);
       float flip=mod(dot(floor(q/d),vec2(1.)),2.);
       vec2 part=mix(f,vec2(1.-f.x,f.y),flip);
       float upper=step(part.x,part.y);
       vec2 site=mix(vec2(.67,.33),vec2(.33,.67),upper);
       site.x=mix(site.x,1.-site.x,flip);
       vec3 b=soft(uv+(site-f)*d*px,log2(d)-1.4);
       float seam=min(abs(part.x-part.y)*.707,.5-max(abs(f.x-.5),abs(f.y-.5)));
       float motif=sin(mix(q.x,q.y,upper)+flip*3.);
       return mix(#422f32,b*(1.+.27*motif*k.z),smoothstep(.0,1.05,seam*d-2.1*k.y));`]
  ]);
})();
