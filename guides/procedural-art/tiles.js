// Distances to the edges of regular and Archimedean tilings. One repeat
// spans a convenient construction unit, so face sizes can vary by tiling.
(() => {
  'use strict';
  const {min,max,sqrt,cos,abs,round,floor,sin,hypot}=Math;
  const {sources,helpers,study}=window.patternLab;
  const {smooth,fract,mod}=helpers;
  const math='https://mathworld.wolfram.com/';
  Object.assign(sources,{
    regular:['Weisstein · The three regular tessellations',math+'RegularTessellation.html'],
    gridParts:['Amit Patel · Centers, corners and neighbors','https://www.redblobgames.com/grids/parts/'],
    nearestHex:['Amit Patel · Finding the closest hexagon center','https://www.redblobgames.com/grids/hexagons/more-pixel-to-hex.html'],
    semiRegular:['Weisstein · Semiregular tessellations',math+'SemiregularTessellation.html'],
    vertex:['Math is Fun · Diagrams and vertex notation','https://www.mathsisfun.com/geometry/tessellation.html'],
    kagome:['MathWorld · Kagome lattice',math+'KagomeLattice.html'],
    truchet:['Weisstein · Truchet’s triangles and Smith’s arcs',math+'TruchetTiling.html'],
    carlson:['Carlson · Multi-Scale Truchet Patterns, Bridges 2018','https://archive.bridgesmathart.org/2018/bridges2018-39.pdf']
  });

  // Two rectangular grids, shifted by a half step along both axes, form
  // a triangular lattice. Keep the offset from whichever center is closer.
  const neighbor=(x,y)=>{
    const h=sqrt(3),u=x-round(x),v=y-h*round(y/h);
    const a=u-(u<0?-.5:.5),b=v-(v<0?-h:h)/2;
    return a*a+b*b<u*u+v*v?[a,b]:[u,v];
  };
  const triangularSeam=(x,y)=>{
    const h=sqrt(3)/2,line=t=>abs(t-h*round(t/h));
    return min(line(y),line(h*x+y*.5),line(h*x-y*.5));
  };
  const enamel=(gap,pitch,cell)=>{
    const w=gap/1000,k=100/pitch;
    return (x,y)=>{
      const [d,tone]=cell(x*k,y*k);
      const rim=smooth(w,w+.012,d);
      return rim*(tone+.15*cos(48*(d-w))*(1-smooth(w,w+.11,d)));
    };
  };
  const sector=(x,y)=>{
    const [u,v]=neighbor(x,y),a=abs(u),b=abs(v),h=sqrt(3)/2;
    return a>=h*b+.5*a?[a,b]:[.5*a+h*b,abs(h*a-.5*b)];
  };
  Object.assign(helpers,{neighbor,triangularSeam,enamel,sector});
  const settings=[
    ['Repeat scale/35 115 5/%/100% spans half the frame height. Compare vertex patterns at similar scale.',70],
    ['Joint half-width/2 32 2/‰/Inset every face by this many thousandths of the construction unit.',10]
  ];
  const grout=body=>'float sampleField(vec2 p, vec4 k) {\n'+
    '  p *= 100.0 / k.x;\n  float w = k.y * 0.001;\n  '+body+'\n'+
    '  float rim = smoothstep(w, w+0.012, d);\n'+
    '  return rim * (0.66 + 0.15 * cos(48.0*(d-w)) * (1.0-smoothstep(w, w+0.11, d)));\n}';
  study({
    group:'Regular tilings',selector:'Face',palette:'kiln',controls:settings,
    question:'Which single regular shape can I repeat edge to edge without gaps?',
    refs:'regular gridParts nearestHex uniform',heading:'Count the angles around a corner',
    evidence:'In a flat edge-to-edge tiling of one regular polygon, each corner has to complete a full turn. Six 60° angles, four 90° angles and three 120° angles give the three possibilities. This enamel study measures the shortest distance to a joint and shades a rim. The repeat scale sets a square or triangle side or the distance between adjacent hexagon centers.',
    experiment:'Set Repeat scale to 100 and Joint half-width to 2. Compare the number of faces around a vertex. Raise the width and look at which small corners disappear first.',
    glsl:[
      grout('vec2 q = abs(p - round(p));\n  float d = min(q.x, q.y);'),
      grout('float h = sqrt(3.0)*0.5;\n  vec3 q = vec3(p.y, h*p.x+0.5*p.y, h*p.x-0.5*p.y);\n  q = abs(q - h*round(q/h));\n  float d = min(q.x, min(q.y, q.z));'),
      grout('vec2 pitch = vec2(1.0, sqrt(3.0));\n  vec2 q = abs(p - pitch*round(p/pitch));\n  vec2 a = 0.5*pitch - q;\n  if (dot(a,a)<dot(q,q)) q = a;\n  float d = 0.5-max(q.x, dot(q, 0.5*pitch));')
    ],
    rows:[
      ['square-tiling','Square tessellation',(pitch,gap)=>enamel(gap,pitch,(x,y)=>
        [min(abs(x-round(x)),abs(y-round(y))),.66]),
      'Two perpendicular sets of seams give four identical corners per crossing. A minimum picks whichever seam is closer.',
      'Moving diagonally across corners can appear to connect tiles that only touch at a point. Define adjacency separately.',
      'Look for four-way crosses where straight grooves meet.',
      'Draw a square enamel grid from the nearest horizontal and vertical seam. Keep both pitches equal on a wide canvas.',
      'Check four equal faces around a joint and confirm a tile stays square after resizing.','regular square grid 4.4.4.4'],

      ['triangle-tiling','Triangular tessellation',(pitch,gap)=>enamel(gap,pitch,(x,y)=>
        [triangularSeam(x,y),.66]),
      'Three families of parallel lines meet at 60°. Their spacing is the altitude of an equilateral triangle, so the up and down faces share the same side length.',
      'Using the side length for the row height stretches the diagonal spacing or breaks the common intersections.',
      'Find the alternating tip-up and tip-down rows and count six faces around a point.',
      'Draw three seam families 60° apart. Keep the line spacing equal to the intended side times √3 divided by two.',
      'At unit side, horizontal joints should be about 0.866 apart. Check that six edges meet without a tiny split.','equilateral triangle tiling 3.3.3.3.3.3'],

      ['hexagon-tiling','Hexagonal tessellation',(pitch,gap)=>enamel(gap,pitch,(x,y)=>{
        const [u,v]=neighbor(x,y),a=abs(u),b=abs(v);
        return [.5-max(a,.5*a+sqrt(3)*.5*b),.66];
      }),
      'Each point belongs to its closest center in a triangular lattice. The six equally close neighbors cut out the straight sides of a honeycomb.',
      'Rounding just the row and column picks a rectangle near sloping edges. Include the staggered candidate before measuring the rim.',
      'Inspect a Y joint where three sloping or upright sides end at one point.',
      'Shade regular hexagons around staggered centers. Preserve equal center spacing in all six neighbor directions.',
      'Sample the boundary halfway to each neighbor and confirm that exactly three cells share a vertex.','honeycomb tile staggered hex grid 6.6.6']
    ]
  });

  const arch=(options)=>study({selector:'Vertex pattern',controls:settings,refs:'semiRegular vertex kagome',...options});
  arch({
    group:'Cut and expand a tiling',palette:'etch',
    question:'How can I fill the gaps between large polygons with smaller regular faces?',
    heading:'A vertex code describes the shapes in walking order',
    evidence:'Read the number of sides on each face as you walk around one corner. A 3.6.3.6 sequence alternates triangles and hexagons. A 3.12.12 sequence places one triangle beside two dodecagons. In a uniform pattern the arrangement repeats at every corner. The study constructs five of the eight mixed patterns from one nearest square or triangular lattice point. Color identifies face families.',
    experiment:'Set Joint half-width to 2 and select Truncated hexagonal. Count three faces at a corner. Switch to Trihexagonal and see which edge contacts become point contacts.',
    rows:[
      ['truncated-square','Truncated square',(pitch,gap)=>enamel(gap,pitch,(x,y)=>{
        const a=abs(x-round(x)),b=abs(y-round(y));
        const d=.5-max(a,b,(a+b)/sqrt(2));
        return [abs(d),d>0?.43:.79];
      }),
      'Trim every square corner until the diagonal cut and the remaining sides match. The cutoffs join to make a smaller square between octagons.',
      'A free corner radius or arbitrary bevel gives unequal octagon sides. Equal edge length fixes the cut depth.',
      'Find a pale diamond and the two octagons meeting at each of its corners.',
      'Make a 4.8.8 floor by intersecting square and 45° bounds at equal distance from each center. Keep the edge lengths equal.',
      'Compare an octagon’s horizontal and diagonal sides. Each gap must be a square rotated 45°.','octagon square mosaic truncated 4.8.8'],

      ['truncated-hex','Truncated hexagonal',(pitch,gap)=>enamel(gap,pitch,(x,y)=>{
        const [u,v]=neighbor(x,y),a=abs(u),b=abs(v),h=sqrt(3)/2;
        const d=.5-max(a,b,h*a+.5*b,.5*a+h*b);
        return [abs(d),d>0?.44:.82];
      }),
      'Twelve equally spaced side directions round each honeycomb cell into a regular dodecagon. Three clipped corners leave an equilateral triangle.',
      'The triangle has little interior room. A heavy joint can hide it even though the geometry is correct.',
      'Look for the tiny pale triangles pointing alternately up and down.',
      'Cut the corners of a regular honeycomb into a 3.12.12 tiling. Keep the centers fixed and the new triangles equilateral.',
      'Count twelve equal edges around a large face. At every vertex two large faces must meet one triangle.','dodecagon triangle mosaic 3.12.12'],

      ['trihexagonal','Trihexagonal',(pitch,gap)=>enamel(gap,pitch,(x,y)=>{
        const [u,v]=neighbor(x,y),a=abs(u),b=abs(v),h=sqrt(3)/2;
        const d=.5*h-max(b,h*a+.5*b);
        return [abs(d),d>0?.44:.77];
      }),
      'Joining successive edge midpoints on a honeycomb makes hexagons that touch at corners. The remaining triangles alternate with them at every vertex.',
      'A broad gap visually separates the tips. Use the underlying edge network when connections matter.',
      'Follow a straight groove through a succession of X-shaped meetings.',
      'Build a 3.6.3.6 tiling with a Kagome edge network. Preserve the corner contacts between hexagons and the equal triangle sides.',
      'At each vertex find two triangles opposite one another and two hexagons opposite one another.','Kagome lattice trihexagonal corner sharing 3.6.3.6'],

      ['rhombitrihexagonal','Rhombitrihexagonal',(pitch,gap)=>enamel(gap,pitch,(x,y)=>{
        const [a,b]=sector(x,y),s=1/(1+sqrt(3)),r=s*sqrt(3)/2;
        if(a<r)return [r-a,.41];
        return b<s/2?[min(a-r,s/2-b),.62]:[b-s/2,.83];
      }),
      'Separate the hexagons just far enough for one square along each side. The three squares around a former joint leave a small triangle.',
      'Spacing and size are linked. Moving the centers while holding the hexagon size fixed turns the squares into rectangles.',
      'Trace the complete belt of squares around one hexagon.',
      'Construct a 3.4.6.4 mosaic with one square between neighboring hexagons. Preserve all three regular face shapes.',
      'Walk a vertex in order and see triangle, square, hexagon, square. Check the square width against the hexagon edge.','small rhombitrihexagonal tiling 3.4.6.4'],

      ['truncated-trihexagonal','Truncated trihexagonal',(pitch,gap)=>enamel(gap,pitch,(x,y)=>{
        const [a,b]=sector(x,y),s=1/(3+sqrt(3)),r=(1-s)/2;
        const z=sqrt(3)*a/2+b/2,d=r-max(a,z);
        if(d>0)return [d,.42];
        return b<s/2?[min(a-r,s/2-b),.82]:[min(z-r,b-s/2),.63];
      }),
      'A dodecagon has room for a square on one edge and a hexagon on the next. Fixing one common side length makes the three corners add to 360°.',
      'At a small scale the little squares are the first pieces to lose their outlines. Use fewer cells for narrow trim.',
      'Check how the bright squares alternate with lighter green hexagons around the largest face.',
      'Build a 4.6.12 tiling by alternating squares and hexagons around each twelve-sided center. Keep the same joint width on all three.',
      'Confirm one square, one hexagon and one dodecagon at every vertex. Compare edge lengths before adding the inset.','great rhombitrihexagonal 4.6.12']
    ]
  });

  study({
    group:'Strips and snub tilings',selector:'Vertex pattern',controls:settings,palette:'opal',
    question:'Why do triangles and squares sometimes form rows and sometimes a pinwheel?',
    refs:'semiRegular vertex gridParts',heading:'Order matters even when the angles fit',
    evidence:'The two mixed square and triangle patterns use exactly three 60° corners and two 90° corners. Their order determines whether adjacent squares share a side or only a point. The last pattern keeps a triangular grid and replaces selected fans of six triangles with a single hexagon. In this rendering the broad scale spans two square sides, two steps between rotated squares or one hexagon center spacing.',
    experiment:'Set Repeat scale to 110 and inspect a square corner. Switch between Elongated triangular and Snub square without changing the controls. Follow the squares sideways to see where a strip turns.',
    rows:[
      ['elongated-triangular','Elongated triangular',(pitch,gap)=>enamel(gap,pitch,(x,y)=>{
        const h=sqrt(3)/2,j=floor(2*y/(1+h));
        const u=x*2-j*.5,v=y*2-j*(1+h);
        if(v<1)return [.5*min(v,1-v,abs(u-round(u))),.79];
        return [.5*triangularSeam(u,v-1),.43];
      }),
      'A row of edge-sharing squares sits above a row of equilateral triangles. Stagger the next square strip by half a side and all the corners line up.',
      'An odd number of square strips returns with a horizontal offset. A rectangular repeat needs a pair of rows.',
      'Compare the horizontal groove with the half-square shift on the other side of a triangle band.',
      'Alternate square strips with equilateral triangle strips in a 3.3.3.4.4 tiling. Keep the two alternating horizontal offsets.',
      'Follow an upright square edge upward and verify that it lines up again two strips later.','square triangle bands 3.3.3.4.4'],

      ['snub-square','Snub square',(pitch,gap)=>enamel(gap,pitch,(x,y)=>{
        const h=sqrt(3)/2,D=h+.5,i=round(2*x),j=round(2*y);
        const a=(2*x-i)*D,b=(2*y-j)*D*(mod(i+j,2)?-1:1);
        const m=abs(h*a-.5*b),n=abs(.5*a+h*b);
        const d=.5-max(m,n),seam=D/2-abs(n>m?a:b);
        return d>=0?[d/(2*D),.79]:[min(-d,seam)/(2*D),.43];
      }),
      'Turning alternate squares in opposite directions shifts their contact to a corner. Pairs of equilateral triangles fill the gaps left between them.',
      'The two turns and the center spacing must agree. Changing the angle alone opens holes or makes the squares overlap.',
      'Find two neighboring triangles with a common side and four different squares touching the first square at its tips.',
      'Make a snub square tiling with alternating square orientations and a shared diagonal between each triangle pair. Keep every edge the same length.',
      'At each corner see two consecutive triangles, a square, one triangle and a square. No two squares should share an edge.','snub square 3.3.4.3.4 pinwheel'],

      ['snub-hexagon','Snub hexagonal',(pitch,gap)=>enamel(gap,pitch,(x,y)=>{
        const h=sqrt(3)/2,k=sqrt(7),u=k*x,v=k*y;
        const [a,b]=neighbor((2.5*u+h*v)/7,(2.5*v-h*u)/7);
        const m=abs(2.5*a-h*b),n=abs(h*a+2.5*b);
        const d=h-max(n,h*m+.5*n);
        return d>0?[d/k,.79]:[triangularSeam(u,v)/k,.43];
      }),
      'Remove every spoke at selected triangular-grid vertices. Each emptied fan makes a regular hexagon. Stepping two edges along one axis and one along the next places the next fan.',
      'Choosing centers independently can leave two fans touching or isolated vertices with no hexagon. A consistent lattice step preserves the pattern.',
      'Follow the slant of the bright hexagon centers against the horizontal triangle edges.',
      'Use a triangular grid and merge six triangles at each center of an index-seven sublattice. Keep the same slant throughout the surface.',
      'Confirm one hexagon and four triangles at every remaining vertex. The nearest hexagon centers should be √7 side lengths apart.','snub trihexagonal hexagonal 3.3.3.3.6']
    ]
  });

  // One repeatable, intentionally nonuniform number per cell and stream.
  const tileChoice=(i,j,seed)=>fract(sin(53.71*i+7.13*j+seed*3.147)*2657.2);
  const orient=(n,seed,bias,pattern)=>(x,y)=>{
    const i=floor(n*x),j=floor(n*y),a=n*x-i,b=n*y-j;
    const flip=tileChoice(i,j,seed)<bias*.01;
    return pattern(flip?1-a:a,b,i,j,flip);
  };
  const arcRadius=(a,b)=>a+b<1?hypot(a,b):hypot(1-a,1-b);
  Object.assign(helpers,{tileChoice,orient,arcRadius});
  study({
    group:'Truchet tiles',selector:'Motif',palette:'malachite',
    question:'How can tiles make winding lines even if each tile turns independently?',
    controls:[
      ['Tiles per unit/1 8 1//A unit covers half the frame height.',4],
      ['Seed/1 99 1//Pick a repeatable arrangement of orientation choices.',17],
      ['Flip chance/0 100 5/%/Choose the opposite diagonal per tile. At 0% or 100% every diagonal agrees.',50]
    ],
    refs:'truchet carlson repeat',heading:'A local rule at the edge determines the larger drawing',
    evidence:'Truchet explored four rotations of a square split into triangles. Smith’s later design uses two orientations of a pair of arcs. Any two neighbors agree on where the path crosses their shared side. The two-lane variant borrows the thirds used by Carlson at a single scale. This seeded arrangement illustrates the geometry. Its sine-based choices can vary across numeric implementations.',
    experiment:'Use a 50% flip chance and keep the seed. Compare Smith arcs with Two-color domains to see the same boundaries as strokes and as regions. Set the chance to zero to make the turns align.',
    rows:[
      ['truchet-triangles','Truchet triangles',(n,seed,bias)=>orient(n,seed,bias,(a,b,i,j)=>
        (a+b<1)===(tileChoice(i,j,seed+101)<.5)?.88:.21),
      'A diagonal divides each square into two tones. Independent choices of diagonal and dark half give four rotations, letting triangles join into larger shapes.',
      'A triangle can end against a contrasting edge. Choose a midpoint rule if you need connected tracks.',
      'Look for pairs that become diamonds or merge into much larger blocks of color.',
      'Make a two-tone design by choosing a diagonal and a filled corner per square. Keep the choices stable for a given seed.',
      'Turn the flip chance to zero and check that diagonals align while either half can still be filled.','Truchet original four rotations bicolor triangles'],

      ['truchet-arcs','Smith arcs',(n,seed,bias)=>orient(n,seed,bias,(a,b)=>
        1-smooth(.067,.093,abs(arcRadius(a,b)-.5))),
      'A quarter circle around each of two opposite corners reaches adjoining edge midpoints at right angles. Flipping the tile changes the turn and keeps the entry point fixed.',
      'Local continuity can produce tiny loops or paths that leave the frame. It gives no guarantee of a single route through the whole picture.',
      'Track a line past several bends and look for the small closed circles.',
      'Connect adjacent side midpoints with opposite quarter circles of half a tile radius. Keep tangents aligned across every shared edge.',
      'Check all four pairings of neighboring orientations. Each shared midpoint must carry one continuous stroke.','Smith Truchet arc maze loop'],

      ['truchet-regions','Two-color domains',(n,seed,bias)=>orient(n,seed,bias,(a,b,i,j,flip)=>{
        const inside=arcRadius(a,b)<.5;
        return mod(i+j+Number(flip)+Number(inside),2)?.83:.19;
      }),
      'Each arc separates opposite colors. Alternating the starting color by row and column and correcting for a flip makes neighbors agree along an entire edge.',
      'An odd number of tiles around a wrapped axis breaks this parity rule. Check both the orientation repeat and the color repeat when making a seamless swatch.',
      'Compare a small circle in Smith arcs with the solid spot in this version.',
      'Fill the regions between Smith arcs with two colors using cell parity and orientation. Preserve every arc location and the seed.',
      'Sample just inside both sides of each tile boundary. Away from the midpoint both values must match.','Truchet two color region fill checkerboard parity'],

      ['truchet-rails','Paired arcs',(n,seed,bias)=>orient(n,seed,bias,(a,b)=>
        1-smooth(.022,.038,abs(abs(arcRadius(a,b)-.5)-1/6))),
      'Two concentric turns meet each edge at one third and two thirds. Reflection swaps the two positions, so every neighboring tile supplies a matching pair.',
      'Simply placing half-size tiles alongside a full-size tile leaves unmatched ends. A multiscale design needs extra connections.',
      'Follow both tracks around one tight bend. Their spacing stays fixed even where their lengths differ.',
      'Route paired arcs through the one-third and two-third positions of each edge. Keep strokes narrow enough to separate opposite turns.',
      'Count two crossings per side in either orientation and confirm they stay distinct at the center of the square.','Truchet nested tracks Carlson thirds']
    ]
  });
})();
