// A deliberately asymmetric leaf makes each reflection visible. Copies are
// positioned geometrically, then wrapped on the infinite translation lattice.
(() => {
  'use strict';
  const {min,max,abs,hypot,sqrt,cos,sin,PI,floor,atan2,round}=Math;
  const {helpers,sources,study,spin}=window.patternLab;
  const {clamp,smooth,mix,mod}=helpers;
  Object.assign(sources,{
    groups:['David Eck · Planar symmetry groups','https://math.hws.edu/eck/js/symmetry/symmetry-info.html'],
    strip:['Cornell · Repeating patterns on a strip','https://www.classe.cornell.edu/~dms79/xrd/xtallography/Repeating%20Patterns%20on%20a%20Strip.htm'],
    plane:['Hobart and William Smith Colleges · Identifying plane symmetries','https://math.hws.edu/eck/math110_s08/symmetries/'],
    wallpaper:['MathWorld · Wallpaper groups and signatures','https://mathworld.wolfram.com/WallpaperGroups.html'],
    lattice:['Brown · Lattices and group names','https://www.math.brown.edu/tbanchof/2000/ma8/final_projects/group2/IslamicArt.math.symmetry4.html'],
    mit:['MIT · Symmetry classification for tile searches','https://tilingsearch.mit.edu/tileinputd.htm'],
    planeDraw:['David Eck · Draw your own wallpaper orbit','https://math.hws.edu/eck/js/symmetry/wallpaper.html'],
    stripDraw:['David Eck · Draw a frieze','https://math.hws.edu/eck/js/symmetry/frieze.html']
  });
  const petal=(x,y)=>{
    const rim=hypot(1.09*x,2.1*y+.22*x*x);
    const eye=hypot(x-.34,y-.09);
    const edge=1-smooth(.91,1,rim);
    const fill=.56+.34*x-.22*(1-smooth(.019,.065,abs(y+.12*x)));
    return edge*mix(fill,.99,1-smooth(.119,.177,eye))+.54*(1-smooth(.064,.12,hypot(x+.69,y-.37)));
  };
  const wreath=(n,degree,radius,mirror)=>{
    const step=2*PI/n,half=step*.5,a=degree*PI/180;
    return (x,y)=>{
      const theta=mod(atan2(y,x)+half,step)-half;
      const phi=mirror?abs(theta)-half*.5:theta;
      const r=hypot(x,y),u=r*cos(phi)-radius/100,v=r*sin(phi);
      const size=min(.24,.88*radius/100*sin(half/(mirror?2:1)));
      return petal((u*cos(a)+v*sin(a))/size,(v*cos(a)-u*sin(a))/size);
    };
  };
  // Each operation is [rotation degrees, handedness, fractional X and Y shifts].
  // A zero cell height denotes a border with no vertical translations.
  const orbit=(pitch,degree,scale,h,u,v,r,ops,centered=false)=>{
    if(centered)ops=ops.concat(ops.map(([a,s=1,x=0,y=0])=>[a,s,x+.5,y+.5]));
    const cells=ops.map(([angle,s=1,tx=0,ty=0])=>{
      const a=angle*PI/180,b=a+s*degree*PI/180;
      return [cos(a)*u-sin(a)*v*s+tx,sin(a)*u+cos(a)*v*s+h*ty,cos(b),sin(b),s];
    });
    const radius=r*scale/100;
    return (x,y)=>{
      let result=0;
      for(let j=0;j<cells.length;j++){
        const c=cells[j];
        const dx=x*100/pitch-c[0],localX=dx-round(dx);
        if(abs(localX)>radius)continue;
        const dy=y*100/pitch-c[1],localY=h?dy-round(dy/h)*h:dy;
        if(abs(localY)>radius)continue;
        result=max(result,petal((c[2]*localX+c[3]*localY)/radius,c[4]*(c[2]*localY-c[3]*localX)/radius));
      }
      return result;
    };
  };
  const turns=(n,mirror=null)=>{
    const rotations=Array.from({length:n},(_,i)=>[i*360/n]);
    return mirror===null?rotations:rotations.concat(rotations.map(([a])=>[a+2*mirror,-1]));
  };
  Object.assign(helpers,{petal,wreath,orbit,turns});
  study({
    group:'Rosette symmetry',selector:'Arrangement',question:'How do I turn a spinning flower into a mirror-symmetric medallion?',
    controls:[['Sectors/3 14 1//A full turn is divided into this many equal parts.',7],
      ['Petal angle/-50 90 5/°/Tilt the original leaf before making its copies.',35],
      ['Ring radius/35 75 5/%/Move the leaves away from the center. Each is scaled to fit its sector.',60]],
    refs:'groups shape',heading:'Rotation keeps handedness. Reflection reverses it.',
    evidence:'A cyclic group of order n repeats the same orientation pattern after a turn of 360° divided by n. A dihedral group adds n reflection axes. The small side dot makes each leaf asymmetric. A specially chosen symmetric motif can hide the distinction.',
    experiment:'Use five sectors. Count the copies of the bright eye, then trace the side dot relative to that eye. Compare a five-petal rosette with five mirror pairs.',
    palette:'malachite',
    rows:[
      ['cyclic-rosette','Cyclic rosette',(n,d,r)=>wreath(n,d,r,false),
      'Repeating a single rotated leaf keeps every copy’s handedness. The leaning petals make the ring feel as though it turns.',
      'A symmetric seed can introduce an unintended mirror. Inspect an asymmetric detail before classifying a design.',
      'Find the off-axis dot on each leaf and follow its direction around the ring.',
      'Build a cyclic rosette by repeating a motif around one pivot. Preserve the seed’s handedness and radius.',
      'Count n copies. Rotating by one sector should recover the design while reflection should reverse the dot pattern.','Cn rotational symmetry'],
      ['dihedral-rosette','Dihedral rosette',(n,d,r)=>wreath(n,d,r,true),
      'Mirroring each half-sector pairs a leaf with its opposite. The result repeats under turns and flips.',
      'A mirrored word or arrow may become unreadable. Keep directional content on a separate layer.',
      'Find one pair whose two dots face opposite ways across the same axis.',
      'Use a mirrored half-sector for a dihedral medallion. Preserve equal angular spacing and leave lettering outside the reflection.',
      'Verify n rotational positions and n reflection axes. The asymmetric seed should appear 2n times.','Dn kaleidoscope reflection symmetry']
    ]
  });
  const controls=[
    ['Repeat width/60 160 5/%/100 means one unit, or one quarter of this picture width.',110],
    ['Motif angle/-65 115 5/°/Turn the seed before copying it. The small dot shows its handedness.',25],
    ['Motif size/55 130 5/%/Size relative to the starting motif. Large copies may overlap.',100]
  ];
  study({
    group:'Frieze groups',selector:'Border rule',controls,
    refs:'strip groups stripDraw',heading:'All seven kinds of repeating strip',
    question:'Which symmetry makes a border look like alternating footprints?',
    evidence:'A frieze has a smallest translation along one direction. With an asymmetric motif, there are seven possible groups. Rotation can only be a half-turn. A glide is a reflection combined with translation along the mirror line. Two half-step glides restore the original handedness and advance a full repeat. Here the strip runs horizontally.',
    experiment:'Set Repeat width to 100 and reduce Motif size to 75. Compare a horizontal mirror with a half-step glide. Trace a leaf one unit right, then check whether the lower copy lies directly below or halfway along.',
    palette:'kiln',
    rows:[
      ['border-translation','Translation border',(p,d,s)=>orbit(p,d,s,0,.24,.14,.36,[[0]]),
      'Sliding one asymmetric stamp along a strip repeats its orientation exactly. Every dot faces the same way.',
      'The repeated motif can have its own hidden mirror, making the strip appear more symmetric than the placement rule.',
      'Compare the lean and side dot of two neighbors.',
      'Create a frieze using only a horizontal translation. Preserve the seed orientation, spacing and scale.',
      'One translation period must leave all marks unchanged. Verify that neither a flip nor a half-turn alone aligns them.','frieze translation simple repeat'],
      ['border-turn','Half-turn border',(p,d,s)=>orbit(p,d,s,0,.24,.21,.305,[[0],[180]]),
      'Rotating a second stamp by 180 degrees places a matching detail on the opposite side of the turning point.',
      'A half-turn reverses left and right as well as up and down. This is different from mirroring across the centerline.',
      'The lower leaf points back in the opposite direction while retaining the same handedness.',
      'Alternate a motif with its half-turn about a fixed point on the centerline. Keep one full horizontal repeat unchanged.',
      'Test a half-turn around the center of the image. Verify that a plain horizontal reflection fails to align the dot.','rotational frieze twofold symmetry'],
      ['border-upright-mirror','Vertical mirror border',(p,d,s)=>orbit(p,d,s,0,.24,.14,.225,[[0],[180,-1]]),
      'A mirror across a vertical line creates a facing pair at one height. The point of the leaf alternates left and right.',
      'The pair can collide when the motif grows wider than the gap to the mirror.',
      'Find two eyes facing one another at equal height.',
      'Place each copy beside a reflection across a vertical line. Keep the same height and full repeat width.',
      'Reflect across a line between partners. Test that the eye and dot both land on corresponding features.','perpendicular mirror border'],
      ['border-horizontal-mirror','Horizontal mirror border',(p,d,s)=>orbit(p,d,s,0,.24,.24,.285,[[0],[0,-1]]),
      'Reflecting across the strip’s centerline aligns the two rows vertically. An eye in the top row has a twin directly below.',
      'An upside-down duplicate can be inappropriate for a directional motif such as written text.',
      'Sight down from one bright eye to its partner below.',
      'Mirror the upper border across its horizontal centerline. Keep matching details aligned at the same X coordinate.',
      'At several X positions verify equal values at opposite Y coordinates. Test an off-center motif.','parallel reflection frieze'],
      ['border-glide','Half-step glide',(p,d,s)=>orbit(p,d,s,0,.24,.23,.30,[[0],[0,-1,.5]]),
      'A flip across the centerline followed by half a repeat puts the opposite foot between neighboring footprints.',
      'A plain translation by half a step fails to match the sides. Use a full repeat when cutting a seamless strip.',
      'Follow the leaf tips as they alternate above and below the middle.',
      'Arrange alternating marks with a glide reflection. Keep the full repeat fixed and shift each flipped copy by exactly half a repeat.',
      'Apply the glide twice. The original orientation must return after one full translation.','glide reflection frieze footprints'],
      ['border-mirror-glide','Mirror and glide border',(p,d,s)=>orbit(p,d,s,0,.18,.23,.182,[[0],[180,-1],[0,-1,.5],[180,1,.5]]),
      'Upright mirrors create face-to-face pairs. A glide shifts the reflected row, placing half-turn centers between the mirror axes.',
      'Adding a second mirror straight across the centerline would remove the offset that distinguishes this group.',
      'Find the narrow gap between upper partners. It sits over a wider gap below.',
      'Repeat facing pairs, then glide the row across the centerline. Preserve upright mirrors and a half-step offset.',
      'Verify vertical mirror symmetry and the glide. Check that the lower row cannot be matched by flipping in place.','mixed frieze rotation vertical reflection'],
      ['border-double-mirror','Double mirror border',(p,d,s)=>orbit(p,d,s,0,.21,.23,.193,[[0],[180,-1],[0,-1],[180]]),
      'Two perpendicular mirrors make a quartet. Their combination automatically creates a half-turn about the intersection.',
      'The quartet is dense. An oversized motif hides the individual mirror relationships.',
      'Find four leaf tips related by the centerline and an upright mirror.',
      'Construct a border using horizontal and vertical mirror axes. Preserve the seed and repeat length.',
      'Verify both flips independently. Rotating by 180 degrees around their intersection should also align the quartet.','horizontal vertical reflective frieze']
    ]
  });

  const paper={controls,selector:'Plane group',refs:'plane lattice wallpaper mit planeDraw',resolution:648};
  study({...paper,
    group:'Wallpaper without quarter-turns',palette:'etch',
    question:'Which repeat keeps every motif facing the same way across a wall?',
    heading:'The first five wallpaper groups',
    evidence:'A wallpaper pattern repeats along two independent directions. There are 17 discrete symmetry types. The five here have either no nontrivial rotation or only a half-turn without reflections. For easy comparison, the examples use a rectangular repeat 0.78 times as tall as it is wide. A general p1 or p2 lattice may be oblique. Inspect the motif as well as the grid.',
    experiment:'Set Repeat width to 100. Compare a leaf with its copy one unit to the right. Then check whether reversing Y alone, or reversing Y plus a half-step horizontally, also finds a match.',
    rows:[
      ['wall-p1','p1 · Translation lattice',(p,d,s)=>orbit(p,d,s,.78,.18,.16,.29,[[0]]),
      'Repeating an asymmetric motif in two directions can fill a surface without adding any rotations or reflections.',
      'A symmetric seed or extra decoration can introduce new symmetries. The placement grid alone does not determine the result.',
      'Watch the dot stay on the same side of each leaf in every row.',
      'Tile one asymmetric motif on two independent translation vectors. Keep the motif orientation fixed.',
      'Check both translations, then verify that a half-turn fails to map the asymmetric mark onto a matching one.','p1 wallpaper repeat lattice'],
      ['wall-p2','p2 · Paired half-turns',(p,d,s)=>orbit(p,d,s,.78,.18,.16,.246,[[0],[180]]),
      'Adding a half-turn produces opposing pairs without flipping their handedness. A rotation center sits midway between partners.',
      'Opposite headings can look mirror-related. A flipped side dot signals a different operation.',
      'Track the dot relative to the leaf before and after the half-turn.',
      'Build a p2 pattern using translation and 180-degree rotation only. Preserve the seed’s handedness.',
      'Verify a half-turn about the origin. A mirror of an asymmetric detail should fail to coincide.','p2 wallpaper rotation'],
      ['wall-pm','pm · Parallel mirrors',(p,d,s)=>orbit(p,d,s,.78,.18,.16,.207,[[0],[0,-1]]),
      'Mirroring across parallel lines makes opposing rows line up without any sideways slip.',
      'A centered copy halfway between rows would add a shorter diagonal translation and change the group.',
      'Compare the horizontal position of the bright eye above and below a gap.',
      'Create a primitive rectangular wallpaper with one family of parallel reflection axes. Preserve horizontal alignment across each mirror.',
      'Test a horizontal reflection, then try a translation by half a cell in both axes. Only the reflection should match.','pm mirror wallpaper'],
      ['wall-pg','pg · Parallel glides',(p,d,s)=>orbit(p,d,s,.78,.18,.16,.246,[[0],[0,-1,.5]]),
      'A reflected row slides half a cell sideways. The pattern includes reversed leaves without any true mirror line.',
      'Reversing the row in place loses the stagger. A symmetric seed can disguise that difference.',
      'Follow one tip across the horizontal gap, then step half a repeat to find its partner.',
      'Use glide reflection to stagger alternating wallpaper rows. Keep the same translation lattice and avoid true reflection axes.',
      'Reflect and move half a cell in X to find a match. Confirm that flipping without the shift fails.','pg wallpaper glide'],
      ['wall-cm','cm · Centered mirrors',(p,d,s)=>orbit(p,d,s,.78,.18,.12,.17,[[0],[0,-1]],true),
      'A second copy halfway across and halfway up the rectangle makes a centered lattice. Mirrors coexist with glide axes between them.',
      'The obvious rectangle is larger than a primitive repeat. Treating every row as an independent offset can introduce drift.',
      'Trace two diagonally adjacent pairs. Their orientations agree after half a step on each axis.',
      'Add a centered translation to a wallpaper of parallel mirrors. Keep the two translation components at half the enclosing rectangle.',
      'Check the half-cell diagonal translation and a direct horizontal reflection. Both must reproduce the same pattern.','cm centered rectangular glide reflection']
    ]
  });
  study({...paper,
    group:'Wallpaper with half-turns',palette:'kiln',
    question:'Why do these rectangular repeats turn halfway around different points?',
    heading:'Look for rotation centers between the mirrors',
    evidence:'The four remaining rectangular families contain half-turns and also reverse handedness. Perpendicular direct mirrors distinguish pmm and cmm from groups with fewer mirror directions. The centered cmm lattice also has half-turn centers away from any mirror. Two perpendicular glides in pgg can produce a half-turn with no direct mirrors.',
    experiment:'Find an upper and lower leaf with opposite lean. Check whether the matching operation uses a shift. In cmm try a 180° turn about the quarter-cell point instead of the mirror intersection.',
    rows:[
      ['wall-pmm','pmm · Mirror grid',(p,d,s)=>orbit(p,d,s,.78,.19,.15,.167,[[0],[180,-1],[0,-1],[180]]),
      'Two perpendicular sets of mirrors make rectangular quartets. The intersections are half-turn centers.',
      'A square grid of identical square motifs could add quarter-turn symmetry. The elongated lattice and asymmetric seed isolate pmm.',
      'Locate the four bright eyes around one mirror intersection.',
      'Build pmm wallpaper by reflecting the seed in the two perpendicular cell axes. Keep rectangular spacing and avoid extra shifts.',
      'Check each reflection and their half-turn product. The quarter-cell diagonal point should not be a half-turn center.','pmm p2mm perpendicular mirrors'],
      ['wall-pmg','pmg · Mirror and glide',(p,d,s)=>orbit(p,d,s,.78,.156,.118,.165,[[0],[0,-1],[180,-1,0,.5],[180,1,0,.5]]),
      'A direct mirror in one direction and a glide in the perpendicular direction create half-turn centers between the direct mirrors.',
      'A direct second mirror would align the staggered partners and give a different pattern.',
      'Look for a horizontal mirror. A vertical flip needs half a row of extra travel.',
      'Use one family of direct mirrors and one perpendicular glide in a pmg tile. Preserve the rectangular repeat.',
      'Check reflection across Y = 0 and a vertical reflection followed by half a repeat height. The vertical reflection alone should fail.','pmg p2mg mirror glide'],
      ['wall-pgg','pgg · Crossing glides',(p,d,s)=>orbit(p,d,s,.78,.124,.088,.184,[[0],[0,-1,.5],[180,-1,0,.5],[180,1,.5,.5]]),
      'Glides in both directions produce paired half-turns. Reversed motifs are present even though no direct mirror aligns the whole design.',
      'Spotting a single reflected pair does not establish a mirror line. Check neighboring copies as well.',
      'Compare each eye with its reflected partner. Both directions require a half-step.',
      'Arrange a pgg lattice with two perpendicular glide reflections. Preserve the two full translation periods.',
      'Apply each glide twice and verify a whole-cell shift. Their composition must produce a half-turn.','pgg p2gg glide pair'],
      ['wall-cmm','cmm · Centered mirror grid',(p,d,s)=>orbit(p,d,s,.78,.112,.103,.119,[[0],[180,-1],[0,-1],[180]],true),
      'A centered translation inserts a second mirrored quartet. Some half-turn centers now sit in the gaps between mirror axes.',
      'A rectangular crop can conceal the extra centered copy. Use a frame covering several full repeats.',
      'Find two matching quartets offset by one half-width and one half-height.',
      'Use a centered rectangular repeat with two perpendicular mirror families. Keep the translations exact over many tiles.',
      'Verify mirrors through the origin and a separate half-turn about the quarter-cell diagonal point.','cmm c2mm diagonal centered wallpaper']
    ]
  });
  study({...paper,
    group:'Square symmetry',palette:'opal',
    question:'How do I keep a pinwheel turning in one direction on a square tile?',
    heading:'Three ways to repeat a quarter-turn',
    evidence:'A 90° turn requires orthogonal equal-length translation vectors in a convenient choice of square cell. All three groups have fourfold centers. In p4m, mirrors pass through those centers. In p4g they run between them. The p4 orbit itself keeps only the rotational copies. Identify the axes using the leaf’s small side dot.',
    experiment:'At width 100 compare the origin under 90° turns. Check whether the vertical axis through it is a mirror. Then look for diagonal mirrors displaced from the center.',
    rows:[
      ['wall-p4','p4 · Turning squares',(p,d,s)=>orbit(p,d,s,1,.286,.11,.203,turns(4)),
      'Four rotations of one asymmetric leaf keep its handedness. Repeating the turn on a square lattice produces pinwheels without mirrors.',
      'Four petals alone do not prove quarter-turn symmetry. The neighboring cells must turn onto one another as well.',
      'Compare the pinwheels across the center and at the tile corners.',
      'Repeat four rotated copies per square lattice point. Preserve the same handedness throughout the p4 pattern.',
      'A quarter-turn around a lattice point must reproduce the design. Reflecting across a line through the point should fail.','p4 quarter turn pinwheel wallpaper'],
      ['wall-p4m','p4m · Mirrored squares',(p,d,s)=>orbit(p,d,s,1,.337,.139,.144,turns(4,0)),
      'Adding a mirror through a fourfold center creates reflection axes both along the grid and on its diagonals.',
      'A motif crossing a mirror can form unwanted joins. Shrink the leaf or keep its important detail inside the wedge.',
      'Find the eight reflected and rotated copies around one center.',
      'Build a p4m square tile with mirrors crossing a quarter-turn center. Preserve the seed detail inside each wedge.',
      'Check a 90° rotation, a horizontal flip and a diagonal flip through the same lattice point.','p4m p4mm square mirrors'],
      ['wall-p4g','p4g · Offset square mirrors',(p,d,s)=>orbit(p,d,s,1,.207,.061,.143,
        turns(4).concat(turns(4).map(([a])=>[a,-1,.5,.5]))),
      'Placing reflected copies at the square center offsets the mirrors. Adjacent pinwheels turn opposite ways while each hub still has fourfold rotation.',
      'Reflecting about a line through the hub changes the orbit. A glide is required along the grid directions.',
      'Find alternating pinwheel directions and a diagonal mirror between neighboring hubs.',
      'Repeat a p4g tile with reflected quarter-turn clusters at half-cell offsets. Keep mirrors off the fourfold hubs.',
      'Verify quarter-turns at the hub and a mirror along x − y = 0.5 cell. A horizontal reflection through the hub should fail.','p4g p4gm gliding square mirrors']
    ]
  });
  const honey=(p,d,s,ops)=>orbit(p,d,s,sqrt(3),.308,.086,.129,ops,true);
  Object.assign(helpers,{honey});
  study({...paper,
    group:'Triangular symmetry',palette:'malachite',
    question:'Which mirrors pass through threefold centers in a hexagonal pattern?',
    heading:'Distinguish the two threefold mirror families',
    evidence:'A triangular lattice can be drawn as a rectangle of width one and height √3 with a second copy at its center. The diagonal primitive translation then has length one and makes a 60° angle with the horizontal. In p3m1 every threefold center lies on a mirror. In p31m some do not. The sixfold groups also allow a 60° turn.',
    experiment:'Set Repeat width to 100. Find the origin and the point directly above it at Y ≈ 0.577. Both are threefold centers. Compare which of them lie on mirrors in p31m and p3m1.',
    rows:[
      ['wall-p3','p3 · Threefold rotation',(p,d,s)=>honey(p,d,s,turns(3)),
      'Three equal turns on a triangular lattice make groups of three leaves. Their asymmetry keeps a shared sense of rotation.',
      'A six-sided arrangement of neighbors does not guarantee 60° rotational symmetry of the motif.',
      'Count the leaves around one small threefold hub.',
      'Make a p3 wallpaper with three copies per primitive lattice cell. Keep a consistent handedness and two equal-length primitive translations.',
      'Test a 120° turn about the origin and compare it with a 60° turn. Only the first should align all marks.','p3 triangular grid wallpaper'],
      ['wall-p3m1','p3m1 · Mirrors through every hub',(p,d,s)=>honey(p,d,s,turns(3,90)),
      'Threefold rotations and mirrors through every hub make mirrored triangular wedges. Each threefold center belongs to a reflection axis.',
      'The name differs by just two reversed characters from p31m. Counting the number of copies alone does not separate them.',
      'Follow a vertical mirror upward through the origin and the next threefold center.',
      'Use p3m1 symmetry so every threefold center lies on a mirror axis. Preserve the triangular translation lattice.',
      'Verify vertical reflection through the origin and check that all inequivalent threefold centers lie on mirror lines.','p3m1 triangle mirror wallpaper'],
      ['wall-p31m','p31m · Free threefold hubs',(p,d,s)=>honey(p,d,s,turns(3,0)),
      'Turning the mirror family relative to the lattice leaves some threefold centers off every mirror. Those centers can read as turning clusters.',
      'A symmetrical seed can hide the off-axis rotations. Check a lopsided marker at several centers.',
      'Compare the cluster directly above the origin with the one at the origin.',
      'Make a p31m pattern with a threefold center away from the mirrors. Keep the primitive repeat length fixed.',
      'At unit pitch, verify a mirror across Y = 0 and a threefold rotation at (0, √3 ÷ 3). Confirm no mirror runs through the latter.','p31m triangular reflection wallpaper'],
      ['wall-p6','p6 · Sixfold rotation',(p,d,s)=>honey(p,d,s,turns(6)),
      'Six equal turns produce a single-handed six-leaf rosette at each lattice point. The nearest neighbors form a hexagon.',
      'A reflected copy would introduce a second handedness. Keep seed and orientation consistent through the lattice.',
      'Count six same-handed leaves around the central hub.',
      'Use a p6 wallpaper of six rotated copies. Preserve the lattice and the seed orientation without reflections.',
      'Verify a 60° turn and both primitive translations. Check that the side dot does not match under reflection.','p6 hexagonal rotational symmetry'],
      ['wall-p6m','p6m · Sixfold mirrors',(p,d,s)=>honey(p,d,s,turns(6,0)),
      'Sixfold turns together with mirrors place reflected pairs around each hub. Every 30° wedge supplies the next by a flip.',
      'Twelve copies share a hub. Oversized marks can merge near its center and obscure the symmetry.',
      'Find six pairs and compare the side dot across each wedge boundary.',
      'Construct a p6m tile from a mirrored 30° wedge on a triangular lattice. Keep the motif legible at the hub.',
      'Verify 60° rotations and mirror directions separated by 30°. Check that a 30° turn alone fails.','p6m p6mm hexagonal kaleidoscope']
    ]
  });
})();

// For each group, show a representative operation. This view does not change
// the scalar sampler and is never baked into the repeated motif.
(() => {
  const transforms={
    'cyclic-rosette':'ring', 'dihedral-rosette':'dihedral',
    'border-translation':'shift','border-turn':'half','border-upright-mirror':'vertical',
    'border-horizontal-mirror':'horizontal','border-glide':'glide',
    'border-mirror-glide':'step','border-double-mirror':'cross',
    'wall-p1':'shift','wall-p2':'half','wall-pm':'horizontal','wall-pg':'glide','wall-cm':'centered',
    'wall-pmm':'cross','wall-pmg':'side','wall-pgg':'glides','wall-cmm':'centered-cross',
    'wall-p4':'square','wall-p4m':'square-mirrors','wall-p4g':'offset-mirrors',
    'wall-p3':'triangle','wall-p31m':'free','wall-p3m1':'fixed','wall-p6':'six','wall-p6m':'twelve'
  };
  for(const item of window.guide.items){
    const type=transforms[item.id];if(!type)continue;
    item.art.overlay=type;
    const field=item.fields.at(-1);
    field[2]=4;field[7].push('Symmetry guides');
    field[6]='Choose Symmetry guides to see example axes, turn centers or a repeat vector.';
  }
})();
