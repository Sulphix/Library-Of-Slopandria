// The same scalar field sampled through sections, displacement and periodic
// coordinates. These are illustrated texture constructions, in local units.
(() => {
  'use strict';
  const {sources,helpers,study}=window.patternLab;
  const {cos,sin,PI,hypot,floor,abs,sqrt}=Math;
  const {mod,fract,mix,smooth,fade,tileChoice,clamp}=helpers;
  Object.assign(sources,{
    mitMarble:['MIT 6.837 · Solid textures and procedural marble','https://groups.csail.mit.edu/graphics/classes/6.837/F04/assignments/assignment6/'],
    wood:['University of Wisconsin–Madison CS559 · Wood shader','https://pages.graphics.cs.wisc.edu/559-sp23/posts/wood/'],
    solid:['Physically Based Rendering · Solid and procedural texturing','https://www.pbr-book.org/3ed-2018/Texture/Solid_and_Procedural_Texturing'],
    noise:['The Book of Shaders · Value and gradient noise','https://thebookofshaders.com/11/'],
    domain:['The Book of Shaders · Octaves, turbulence and domain warping','https://thebookofshaders.com/13/'],
    periodic:['Ronja · Periodic lattice noise','https://www.ronja-tutorials.com/post/029-tiling-noise/'],
    torus:['Amit Patel · Wraparound with circular coordinates','https://www.redblobgames.com/maps/terrain-from-noise/']
  });

  // Finite repeatable value table. Interpolate the four neighboring values.
  const valueTable=(seed,n=128)=>{
    const table=Float64Array.from({length:n*n},(_,i)=>tileChoice(i%n,floor(i/n),seed));
    return (x,y)=>{
      const i=floor(x),j=floor(y),a=mod(i,n),b=mod(i+1,n);
      const c=mod(j,n)*n,d=mod(j+1,n)*n,u=fade(x-i),v=fade(y-j);
      return mix(mix(table[c+a],table[c+b],u),mix(table[d+a],table[d+b],u),v);
    };
  };
  const logGrain=(bands,amount,seed)=>{
    const noise=valueTable(seed),k=amount*.001;
    return (x,y,z)=>{
      const a=x+k*1.6*(noise(z*.9,2.4)-.5);
      const b=y+k*1.6*(noise(z*.9,8.7)-.5);
      const r=hypot(a,b)*(1+.085*z);
      const ring=r+k*(noise(2.4*a+.27*z,2.4*b)-.5);
      const u=fract(ring*bands);
      const late=smooth(.52,.98,u)*(1-smooth(.98,1,u));
      return .69-.38*late+.13*cos(u*PI)+.07*(noise(33*r,1.3*z)-.5);
    };
  };
  Object.assign(helpers,{valueTable,logGrain});
  const seed=['Seed/1 99 1//Choose a new arrangement and keep it stable while comparing methods.',29];
  study({
    group:'Cut a solid texture',selector:'Cut',palette:'kiln',resolution:600,
    question:'How do I make the grain on different faces look like one block of wood?',
    controls:[
      ['Rings per unit/3 14 1//Set ring frequency at the reference cross section.',7],
      ['Irregularity/0 140 5/%/Bend the center and perturb growth bands in the shared volume.',65],seed],
    refs:'wood solid noise',heading:'Sample one volume on four different planes',
    evidence:'In solid texturing a position in the material determines its color. This stylized log runs along z. Growth bands depend on distance from a wandering center, a slight taper and smooth variation. The cuts share the whole function. The controls and taper are illustrative. No tree species or physical growth rate is inferred.',
    experiment:'Set Irregularity to zero. Compare End grain to Radial cut and Tangential cut. Increase it again to see all three inherit the same variation. Use Scan profile to inspect the thin dark band in each ring.',
    rows:[
      ['solid-end-grain','End grain',(n,k,seed)=>{
        const wood=logGrain(n,k,seed);
        return (x,y)=>wood(x,y,0);
      },
      'A cut across the log samples all the rings at one position along its length. Equal radial distances trace nearly closed bands around the core.',
      'A fresh ring stamp on every face will disagree at the corners. The adjoining long face must sample the same three-dimensional positions.',
      'Start at the core and follow the dark edge around one growth band.',
      'Generate end grain by cutting across a shared cylindrical wood field. Keep the material axis, ring scale and seed consistent with the long faces.',
      'With no irregularity, compare points at the same distance from the center. Allow only the intentional radial detailing.','timber cross section end grain growth rings solid procedural'],

      ['solid-radial-grain','Radial cut',(n,k,seed)=>{
        const wood=logGrain(n,k,seed);
        return (x,y)=>wood(y,0,x);
      },
      'A long cut through the reference axis crosses the same rings on both sides. Viewed from the side they become nearly parallel lines tapering along the board.',
      'If the center wanders away from the plane, some inner rings never cross it. This simplified material omits rays and knots.',
      'Compare the upper and lower halves at zero irregularity, then increase the drift.',
      'Slice the same wood volume along its reference axis for a radial face. Keep growth scale, taper and center drift unchanged.',
      'At zero drift check matching colors above and below the axis. At z equal to zero compare the cross section along its horizontal diameter.','longitudinal wood radial slice quarter grain'],

      ['solid-tangent-grain','Tangential cut',(n,k,seed)=>{
        const wood=logGrain(n,k,seed);
        return (x,y)=>wood(y,.44,x);
      },
      'Moving a long cut off the core makes it graze some growth layers. In a tapered log the intersections curl into arches, with the innermost rings missing.',
      'A perfect cylinder with no taper or drift gives parallel tracks on this cut. The arch depends on the radius changing along the length.',
      'Look for sideways arches near the middle of the board where the plane grazes a ring.',
      'Offset a lengthwise plane in the tapered wood field to produce cathedral grain. Preserve the seed and scale used for the end grain.',
      'At the center of the image sample the cross section 0.44 units off its center. Both cuts should give the same value.','wood flat sawn tangential plane cathedral grain'],

      ['solid-oblique-grain','Oblique cut',(n,k,seed)=>{
        const wood=logGrain(n,k,seed);
        return (x,y)=>wood(y,.42*x,sqrt(1-.42*.42)*x);
      },
      'Tilting the long cut crosses the axis once. The same rings stretch into long loops and gradually open out toward the ends of the slice.',
      'Simply stretching a two-dimensional texture would also stretch its small details. A true tilted sample changes the material position along the whole board.',
      'Follow the loops immediately around the center and compare their width with End grain.',
      'Cut a plane obliquely through the same solid wood texture using two perpendicular unit steps. Preserve the original material scale.',
      'Along the center column both this cut and the radial cut pass through the same material points. Compare their values there.','angled wood cut cross grain oblique slice']
    ]
  });

  const layered=(seed,count,fold=false)=>{
    const noise=valueTable(seed);
    return (a,b)=>{
      let sum=0,w=.5;
      for(let j=0;j<count;j++){
        const q=2*noise(a,b)-1;
        sum+=w*(fold?abs(q):q);
        const t=1.6*a-1.2*b+7.13;
        b=1.2*a+1.6*b+4.61;a=t;w*=.5;
      }
      return sum;
    };
  };
  const mineral=t=>.22+.66*(.5+.5*cos(2*PI*t))**.3;
  const bead=(x,y)=>{
    const d=hypot(fract(x)-.5,fract(y)-.5);
    return .25+.57*(1-smooth(.26,.31,d))+.14*cos(29*d);
  };
  Object.assign(helpers,{layered,mineral,bead});
  const detail=[
    ['Distortion/0 150 5/%/At zero the underlying motif is undisturbed.',75],
    ['Detail layers/1 6 1//Double the frequency with each rotated layer and halve its strength.',4],seed];
  study({
    group:'Veins and turbulence',selector:'Perturbation',palette:'etch',controls:detail,resolution:540,
    question:'How can I give regular stone bands hairline veins and folded details?',
    refs:'mitMarble domain noise',heading:'Where the irregularity enters matters',
    evidence:'A smooth value table interpolates random corner numbers. Each additional layer rotates the coordinates, doubles their frequency and halves its weight. The first example colors the original bands with this field. The next two change where a band falls. Folding each signed layer before adding it creates creases at its zero crossings. These are graphic analogies for stone.',
    experiment:'Set Distortion to 0 and confirm that all three give the same diagonal bands. Restore 75 and raise Detail layers one at a time. Follow the center of a dark vein to distinguish tinting from displacement.',
    rows:[
      ['stone-tint','Surface mottling',(k,n,seed)=>{
        const noise=layered(seed,n);
        return (x,y)=>clamp(mineral(1.7*y+.78*x)+k*.004*noise(x*2,y*2));
      },
      'Adding a cloudy value after the band calculation changes light and dark patches without moving the band coordinates.',
      'Large additions clip to flat white or black. They can hide a line while leaving its center exactly where it started.',
      'Look along one perfectly straight dark diagonal through the mottled surface.',
      'Tint the stone with layered value noise after computing the vein mask. Preserve every vein position and direction.',
      'Toggle the tint and compare the underlying band coordinates. Check clipped areas in the grayscale view.','procedural stone additive color variation noise tint'],

      ['stone-phase','Marble phase warp',(k,n,seed)=>{
        const noise=layered(seed,n);
        return (x,y)=>mineral(1.7*y+.78*x+k*.012*noise(x*2,y*2));
      },
      'Adding a smooth offset before the repeating wave shifts each vein. Nearby points move together, so straight stripes bend into continuous curves.',
      'When the offset changes too quickly it turns a band back on itself. Filter the fine layers before shrinking the texture.',
      'Follow a vein around the broadest bend and notice how its neighbors compress.',
      'Displace a marble wave with signed layered noise before shaping its thin dark veins. Keep the base spacing, tilt and palette.',
      'With displacement zero recover straight veins. Restore the offset and check that narrow bends still resolve when the image is reduced.','marble noise offset phase modulation procedural stone'],

      ['stone-turbulence','Turbulent veins',(k,n,seed)=>{
        const noise=layered(seed,n,true);
        return (x,y)=>mineral(1.7*y+.78*x+k*.012*noise(x*2,y*2));
      },
      'Taking each noise layer’s absolute value turns its sign changes into sharp folds. Smaller layers add smaller creases across the larger ones.',
      'Every folded layer contributes a positive offset. Center the sum if the average band position must stay fixed.',
      'Look for narrow pinches where a smooth bend develops a distinct crease.',
      'Fold each signed noise layer before summing it into a marble phase. Keep the same layer frequencies, weights and vein profile.',
      'Compare with the signed warp at one layer. The ridges should track its zero crossings, and zero strength should restore the original bands.','turbulence folded noise abs before sum veins']
    ]
  });

  Object.assign(sources,{
    curl:['Bridson, Houriham and Nordenstam · Curl-Noise for Procedural Fluid Flow','https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph2007-curlnoise.pdf'],
    fourier:['MathWorld · Fourier series and harmonics','https://mathworld.wolfram.com/FourierSeries.html']
  });
  const gradientOffset=(k,n,seed,turn)=>{
    const noise=layered(seed,n),e=.015,scale=.0011*k/(2*e);
    return (x,y)=>{
      const a=1.3*x,b=1.3*y;
      const u=scale*(noise(a+e,b)-noise(a-e,b));
      const v=scale*(noise(a,b+e)-noise(a,b-e));
      return turn?bead(3*x+v,3*y-u):bead(3*x+u,3*y+v);
    };
  };
  Object.assign(helpers,{gradientOffset});
  study({
    group:'Warp an ornament',selector:'Offset',palette:'tidal',controls:detail,resolution:500,
    question:'Which displacement rule bends a dot grid into curls instead of streaks?',
    refs:'domain noise curl transform',heading:'A displacement needs a direction',
    evidence:'The ornament reads the source at a shifted position. A single noise channel can move that point along one axis. A pair can move it in any direction. The last two examples estimate a slope with centered differences. Turning the slope 90° makes it tangent to a contour, as in a two-dimensional stream function. These images apply one displacement. They do not integrate a fluid flow.',
    experiment:'At zero distortion all five rules give the same grid. Raise Distortion to 75 with two layers. Compare the gradient and its quarter turn at the same seed. Raise the layer count and watch the smallest details.',
    rows:[
      ['warp-axis','One-axis warp',(k,n,seed)=>{
        const noise=layered(seed,n);
        return (x,y)=>bead(3*x+.012*k*noise(1.7*x,1.7*y),3*y);
      },
      'Only the horizontal source coordinate moves. A row can ripple sideways while all its samples still come from the same source height.',
      'An axis-locked offset looks artificial when the required motion wraps around a point.',
      'See whether the top and bottom of the dots still fall in level rows.',
      'Displace a repeating ornament horizontally with coherent noise. Keep its vertical coordinates and source motif fixed.',
      'Trace a row across the frame. The sampling height must stay exactly constant through every horizontal bend.','horizontal UV warp water streak'],

      ['warp-vector','Two-channel warp',(k,n,seed)=>{
        const noise=layered(seed,n);
        return (x,y)=>{
          const a=1.7*x,b=1.7*y;
          return bead(3*x+.012*k*noise(a,b),3*y+.012*k*noise(a+13,b+31));
        };
      },
      'Two samples from different places in the noise field provide horizontal and vertical offsets. The rows and columns can now bend independently.',
      'Reusing one value for both offsets restricts motion to a diagonal. Even separate channels can stretch dots unevenly.',
      'Follow the top of a row and compare the vertical drift with One-axis warp.',
      'Use separate noise samples for the two components of a domain warp. Preserve the dot design and horizontal offset from the one-axis version.',
      'Inspect both offset channels. They should differ without changing randomly between redraws.','domain warping vector field independent channels UV distortion'],

      ['warp-nested','Nested warp',(k,n,seed)=>{
        const noise=layered(seed,n);
        return (x,y)=>{
          const a=1.7*x,b=1.7*y,h=.012*k;
          const u=a+h*noise(a+9,b),v=b+h*noise(a,b-5);
          return bead(3*x+h*noise(u,v),3*y+h*noise(u+13,v+31));
        };
      },
      'The first pair of offsets bends the field that supplies the second pair. Small twists can now follow larger bends in the control field.',
      'Every nesting stage adds work and may squeeze new detail below one pixel. Stop adding stages when the outline loses legibility.',
      'Look for a second fold within an already stretched dot.',
      'Distort the input of the offset field once before using it to sample the ornament. Preserve the source and cap the number of stages.',
      'Bypass only the first distortion and compare against Two-channel warp. Check fine bends at delivery size.','recursive domain warp double displacement marbling'],

      ['warp-gradient','Gradient displacement',(k,n,seed)=>gradientOffset(k,n,seed,false),
      'A pair of slope measurements points toward stronger values. The source lookup moves across contour lines fastest where the field is steep.',
      'At peaks and valleys the direction fades. A gradient alone gives no persistent circulation around those points.',
      'Compare the pinched marks with the same seed in Tangent displacement.',
      'Estimate both partial derivatives with centered differences and offset the source along the resulting gradient. Keep the underlying noise fixed.',
      'At a chosen sample verify that moving slightly along the measured vector increases the field unless the slope is near zero.','noise gradient finite differences directional displace'],

      ['warp-curl','Tangent displacement',(k,n,seed)=>gradientOffset(k,n,seed,true),
      'Swapping the two slope components and negating one turns the vector a quarter turn. It now points along a contour and can curl around an extremum.',
      'A single finite step can still stretch areas and cross contours. Following a flow accurately requires integration and a suitable step size.',
      'Look for wrapping bends around the quiet points of the same field.',
      'Use the rotated gradient of one scalar field for a swirling source offset. Preserve its magnitude and the original motif.',
      'Take the dot product of the measured gradient and offset. It should be zero apart from rounding. Compare with the unrotated version.','curl noise stream function perpendicular gradient']
    ]
  });

  // Embed two periodic coordinates in four dimensions. Faster than generating
  // sixteen corner values inside every pixel, this table covers all possible
  // corner indices for the selected range of radii.
  const toroidal=(pitch,n,seed)=>{
    const table=Float64Array.from({length:4096},(_,i)=>tileChoice(i%64,floor(i/64),seed));
    const r=n/(2*PI),w=2*PI*100/pitch;
    return (x,y)=>{
      const a=3+r*cos(x*w),b=3+r*sin(x*w),c=3+r*cos(y*w),d=3+r*sin(y*w);
      const i=floor(a)+8*floor(b)+64*floor(c)+512*floor(d);
      const u=fade(fract(a)),v=fade(fract(b)),s=fade(fract(c)),t=fade(fract(d));
      const row=j=>mix(table[j],table[j+1],u);
      const sheet=j=>mix(row(j),row(j+8),v);
      const volume=j=>mix(sheet(j),sheet(j+64),s);
      return mix(volume(i),volume(i+512),t);
    };
  };
  Object.assign(helpers,{toroidal});
  study({
    group:'Seamless swatches',selector:'Repeat rule',palette:'indigo',resolution:540,
    question:'How do I make a noisy swatch repeat without a square seam?',
    controls:[
      ['Swatch side/40 160 5/%/100% fits four complete repeats across the picture.',100],
      ['Detail/2 14 1//Choose a lattice count, a loop length or a harmonic limit per repeat.',6],seed],
    refs:'periodic torus fourier noise',heading:'Position and slope must both meet at the join',
    evidence:'The first version deliberately cuts a square from a larger value table. The other versions repeat its lattice, move around two circles or choose integer wave counts. Each has a mathematical period in both axes. Lattice interpolation uses a quintic fade with zero slope at its ends. Equal detail settings control scale in different constructions and need not give equal contrast.',
    experiment:'Set Swatch side to 100 and select Scan profile. Compare the jumps at x equal to −1, 0 and 1 with the continuous versions. Use the probe at x equal to ±0.01 to examine both sides of the central join.',
    rows:[
      ['cropped-repeat','Cropped repeat',(pitch,n,seed)=>{
        const noise=valueTable(seed);
        return (x,y)=>noise(fract(x*100/pitch)*n,fract(y*100/pitch)*n);
      },
      'Resetting the coordinates stamps the same square repeatedly. It makes the image periodic even when the last color of the square disagrees with the first.',
      'The mismatched edges form visible lines. Merely wrapping the sample coordinates cannot repair the source values at the join.',
      'Find the vertical and horizontal cuts through the cloudy surface.',
      'Build a diagnostic repeat from a cropped field. Preserve the crop and expose the edge jumps for comparison with a seamless version.',
      'Compare opposite limits at the join across several rows. Record the largest jump even if the exact repeated coordinates agree.','seam on repeated noise fract crop artifact'],

      ['wrapped-lattice','Periodic lattice',(pitch,n,seed)=>{
        const noise=valueTable(seed,n);
        return (x,y)=>noise(x*n*100/pitch,y*n*100/pitch);
      },
      'Wrapping each lattice index makes the last cell interpolate toward the first cell’s values. The fade reaches a level tangent there from both sides.',
      'A periodic table can still show an obvious motif when it contains too few independent values. Additional layers need compatible periods.',
      'Cross the central boundary while following a light patch. Its transition continues on the other side.',
      'Wrap the four lattice corners before interpolating each noise sample. Keep the prescribed period and use a fade with matching endpoint slopes.',
      'Compare value and one-sided slope at joins on both axes, including negative positions and the four-way corner.','tileable value noise modulo lattice seamless'],

      ['torus-swatch','Four-dimensional loop',(pitch,n,seed)=>toroidal(pitch,n,seed),
      'One circle brings the horizontal coordinate back to its start with the same tangent. A second circle does this vertically. Sampling a smooth four-dimensional field along both loops hides the join.',
      'Each sample interpolates sixteen corners. A small loop may explore too little of the field and the contrast can differ from a flat slice.',
      'Inspect the curved patches where the horizontal and vertical seams used to meet.',
      'Map the two tile axes to pairs of sine and cosine coordinates. Sample one smooth four-dimensional field and preserve the requested period.',
      'Compare points one swatch apart along each axis and estimate slopes around zero. Check all sixteen corners stay within the prepared table.','seamless torus tiling 4D noise circular embedding'],

      ['harmonic-swatch','Integer harmonics',(pitch,n,seed)=>{
        const w=2*PI*100/pitch;
        const waves=Array.from({length:12},(_,i)=>[
          1+floor(n*tileChoice(i,1,seed)),
          floor((2*n+1)*tileChoice(i,2,seed))-n,
          2*PI*tileChoice(i,3,seed)]);
        return (x,y)=>{
          let z=0;
          for(const [a,b,t] of waves)z+=cos(w*(a*x+b*y)+t);
          return clamp(.5+.073*z);
        };
      },
      'Every component completes a whole number of turns across either axis. Adding them gives a busy surface whose phases still agree after one tile.',
      'A short list of directions can reveal streaks. High frequencies alias on small images, and clipping the sum can flatten peaks.',
      'Look for crossing bands that continue smoothly through the repeat boundary.',
      'Synthesize a seamless mask from cosine waves with integer horizontal and vertical frequencies. Preserve the chosen repeat width and deterministic phases.',
      'Shift by one swatch independently along both axes. Compare the samples and check for clipping at the lightest peaks.','periodic Fourier synthesis seamless wave texture']
    ]
  });
})();
