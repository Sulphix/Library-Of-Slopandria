// Signed field construction. Negative values mean inside a shape. Only the
// primitive distance formulas guarantee lengths everywhere in the plane.
(() => {
  'use strict';
  const {min,max,abs,hypot,sqrt,cos,sin,log,exp,PI,floor}=Math;
  const {helpers,sources,study}=window.patternLab;
  const {clamp,smooth,mix,mod}=helpers;
  Object.assign(sources,{
    sdf:['Éric Galin · Signed distance fields and gradients','https://perso.liris.cnrs.fr/eric.galin/L2/3-signed-distance-fields.pdf'],
    numeric:['UPC · Projecting onto segments and boxes','https://numfactory.upc.edu/web/Geometria/signedDistances.html'],
    disk:['Ronja · 2D distance primitives','https://www.ronja-tutorials.com/post/034-2d-sdf-basics/'],
    shapeOps:['Ronja · Combining distance fields','https://www.ronja-tutorials.com/post/035-2d-sdf-combination/'],
    bounds:['Mercury · Distance bounds and operators','https://mercury.sexy/hg_sdf/'],
    capsule:['Digital Salmon · Field sampling and operations','https://www.digitalsalmon.com/blog/signed-distance-functions'],
    fieldScale:['Essential Math · Distance under scale and shear','https://www.essentialmath.com/blog/?p=151'],
    corner:['Guangzhi Xu · Deriving the 2D box distance','https://numbersmithy.com/signed-distance-function-to-oriented-2d-boxes/']
  });
  const boxDistance=(x,y,w,h)=>{
    const a=abs(x)-w,b=abs(y)-h;
    return hypot(max(0,a),max(0,b))+min(0,max(a,b));
  };
  const segment=(x,y,u,v)=>{
    const t=clamp((x*u+y*v)/(u*u+v*v));
    return hypot(x-t*u,y-t*v);
  };
  Object.assign(helpers,{boxDistance,segment});
  const size=['Radius/20 70 2/%/100 means one unit. Each profile uses this to set its height.',48];
  const shift=['Center X/-70 70 5/%/Move the shape horizontally without altering distances in local coordinates.',0];
  study({
    group:'Signed distances',selector:'Profile',kind:'signed',controls:[size,shift],
    question:'How can one number per point describe a crisp, scalable shape?',
    refs:'sdf numeric disk corner',heading:'Measure the shortest route to a boundary',
    evidence:'A signed distance function, or SDF, gives the shortest distance to an outline with a sign for which side you are on. These five primitives are exact in their local coordinates. The pale line marks zero. Each thin ripple is 0.1 unit farther from the outline. The artwork caps the color at a distance of one, but the probe still reports the full number.',
    experiment:'Set Radius to 50 and Center X to zero. Probe the origin, the top edge at y = 0.5 and a point above the shape. Then move the center and follow it with the probe.',
    rows:[
      ['circle-sdf','Circle distance',(r,c)=>(x,y)=>hypot(x-c/100,y)-r/100,
      'Subtracting a radius from the distance to the center gives zero on the circumference and a negative value inside.',
      'Stretching one axis changes the shape to an ellipse. The number in those stretched coordinates no longer measures screen distance.',
      'Step upward from the center with the probe. Each step adds the same distance.',
      'Represent the disk using a signed radial distance. Keep horizontal and vertical units equal and expose the center and radius.',
      'Test the center, one point on the circumference and one radius beyond it. Expect minus the radius, zero and plus the radius.','signed distance field sdf circle disk'],
      ['box-sdf','Box distance',(r,c)=>(x,y)=>boxDistance(x-c/100,y,1.52*r/100,r/100),
      'Outside a corner, the nearest point is the corner itself. Inside, the nearer of the two faces sets the negative distance.',
      'The outline has sharp corners. A gradient at the corner or on an interior tie can have several possible directions.',
      'Compare the round outer ripples with the square inner ripples.',
      'Use an exact box field with a Euclidean outside term and signed interior term. Preserve straight sides and the given dimensions.',
      'Move 0.3 beyond a vertical edge and 0.4 beyond a horizontal edge at the same corner. Check that the distance is 0.5.','rectangle signed box distance'],
      ['round-box-sdf','Rounded rectangle',(r,c)=>{
        const h=r/100,corner=.42*h;
        return (x,y)=>boxDistance(x-c/100,y,h*1.52-corner,h-corner)-corner;
      },'Shrinking a box before expanding it by a round radius preserves the outer bounds while replacing each corner with an arc.',
      'The amount of rounding cannot exceed half the shorter side. Past that limit the inner rectangle would have a negative extent.',
      'Follow the white curve from a flat edge into a corner.',
      'Round the rectangle as a smaller box expanded by the corner radius. Preserve the final dimensions and center.',
      'Verify the four extreme coordinates stay fixed and the curve meets each straight side tangentially.','rounded rectangle corner radius dilation'],
      ['capsule-sdf','Capsule distance',(r,c)=>{
        const h=r/100;
        return (x,y)=>segment(x-c/100+h,y,2*h,0)-h;
      },'Each point measures distance to a finite segment. Subtracting a radius produces a constant-width stroke with round caps.',
      'A zero-length segment needs a separate circle case. This study keeps its endpoints apart.',
      'Move along the long centerline and find the flat negative region between the cap centers.',
      'Build a capsule by projecting onto a line segment and clamping to its endpoints. Preserve the stroke radius at both ends.',
      'Compare the maximum interior depth along the centerline and under each cap center. Verify a disk fallback for coincident endpoints.','pill rounded line segment stroke'],
      ['rhombus-sdf','Diamond distance',(r,c)=>{
        const h=r/100,w=1.6*h;
        return (x,y)=>{
          const u=abs(x-c/100),v=abs(y);
          return segment(u-w,v,-w,h)*(u/w+v/h<1?-1:1);
        };
      },'Reflection folds four edges onto one segment. A nearest-point test gives the length and a half-plane test supplies the sign.',
      'The simple diagonal equation gives the right boundary, but without normalization or endpoint tests it gives the wrong length near a tip.',
      'Check the curved outer contours around each sharp tip.',
      'Use symmetry to reduce diamond distance to one finite edge. Keep its long and short diagonals independent.',
      'Verify zero at all four tips. Check that a point directly beyond a tip measures straight back to it.','diamond rhombus distance line segment']
    ]
  });
  const operands=(gap,size)=>{
    const offset=gap/200,r=size/100;
    return (x,y)=>[boxDistance(x+offset,y,.61,.55)-.063,hypot(x-offset,y-.088)-r];
  };
  Object.assign(helpers,{operands});
  const gap=['Center gap/12 150 2/%/Move the two source shapes apart symmetrically.',78];
  const radius=['Disk radius/25 75 1/%/Adjust the right operand without moving the box.',61];
  study({
    group:'Boolean masks',selector:'Operation',kind:'signed',controls:[gap,radius],
    question:'How do I punch a hole, keep an overlap or merge two silhouettes?',
    refs:'bounds shapeOps sdf',heading:'Keep track of signs before trusting lengths',
    evidence:'With negative values inside, a minimum keeps any negative sample. A maximum requires both inputs to be negative. Negating the second field swaps its inside and outside. These rules describe set membership. Their magnitude can underestimate the actual distance to the resulting outline, particularly near intersections. Treat this as a signed field.',
    experiment:'Set Center gap to 78 and Disk radius to 61. Probe the origin, a point far to the left inside the box and a point on the right inside the disk. Compare signs, then separate the shapes.',
    rows:[
      ['sdf-union','Field union',(gap,r)=>{
        const fields=operands(gap,r);
        return (x,y)=>min(...fields(x,y));
      },'Choosing the smaller signed value fills a point if either shape covers it. The shared boundary inside the overlap disappears.',
      'Where the two surfaces are equally close the slope can switch abruptly. A smooth blend may be better for an organic joint.',
      'Find the two sharp joins along the upper and lower outline.',
      'Merge the signed masks with the minimum at each point. Preserve both original exterior profiles away from the join.',
      'Verify that samples inside either input stay inside and that no divider remains across the overlap.','minimum boolean or constructive solid geometry'],
      ['sdf-intersection','Field intersection',(gap,r)=>{
        const fields=operands(gap,r);
        return (x,y)=>max(...fields(x,y));
      },'The larger value stays negative only where both shapes contain the point. This isolates the shared patch.',
      'Once the shapes separate there is no interior. A narrow remaining sliver can disappear between samples.',
      'Raise Center gap until the warm overlap disappears.',
      'Keep the region shared by both signed masks using a maximum. Preserve both source positions.',
      'Check both single-shape regions, the overlap and the separated case. Only the overlap should be inside.','maximum boolean and overlap'],
      ['sdf-difference','Field subtraction',(gap,r)=>{
        const fields=operands(gap,r);
        return (x,y)=>{
          const [a,b]=fields(x,y);
          return max(a,-b);
        };
      },'Flipping the disk’s sign and intersecting it with the box removes any part of the box covered by the disk.',
      'Order matters. Cutting the box from the disk leaves a different outline. Near tangency, the cut can leave tiny features.',
      'Track the inward circular notch as the right operand moves.',
      'Subtract the disk from the rounded box by intersecting the box with the complement of the disk. Keep the uncut side fixed.',
      'Test a disk entirely inside, one crossing the edge and one outside. Verify the untouched box returns when they separate.','boolean cutout difference stencil'],
      ['sdf-xor','Exclusive overlap mask',(gap,r)=>{
        const fields=operands(gap,r);
        return (x,y)=>{
          const [a,b]=fields(x,y);
          return max(min(a,b),-max(a,b));
        };
      },'Removing the intersection from the union leaves points covered by exactly one shape. Either side can make a visible lobe.',
      'Coincident boundaries can still evaluate to zero. A drawn outline there can be misleading even when the negative interior is empty.',
      'Compare the cool middle with the two warm outer pieces.',
      'Combine the two masks with exclusive OR. Preserve both separate lobes and remove their shared region.',
      'Check the four possible memberships. Fill only a point in the first shape alone or the second shape alone.','symmetric difference exclusive or xor']
    ]
  });

  Object.assign(sources,{
    overlap:['Exponential blends and shape swelling','https://www.smish.dev/math/smin_overlap_correction/'],
    quadratic:['ETH Zürich · Blending distance fields (PDF)','https://www.research-collection.ethz.ch/server/api/core/bitstreams/4f52fca9-a4cf-4a6a-a619-bff6e8a2731f/content#page=45'],
    levelset:['Per-Olof Persson · Level sets and normals (PDF)','https://persson.berkeley.edu/math228b/notes/levelset_notes.pdf'],
    treatment:['Chris Green, Valve · Distance field effects (PDF)','https://steamcdn-a.akamaihd.net/apps/valve/2007/SIGGRAPH2007_AlphaTestedMagnification.pdf']
  });

  const join=(gap,k,combine)=>{
    const a=gap/200,w=k/100;
    return (x,y)=>combine(hypot(x+a,y)-.52,hypot(x-a,y)-.52,w);
  };
  Object.assign(helpers,{join});
  study({
    group:'Shape blends',selector:'Join',kind:'signed',
    controls:[['Center gap/40 180 2/%/The disks have radii of 0.52 unit. Their true edges touch at 104.',104],
      ['Blend reach/4 44 2/%/A common length parameter. The four formulas use it differently.',24]],
    question:'Why do two separate shapes melt into a bridge before they touch?',
    refs:'overlap shapeOps bounds quadratic',heading:'Trade the exact union for a shaped connection',
    evidence:'The operands are two circle distances. Their minimum gives a sharp union. The smooth versions lower that minimum where the fields are close in value. An exponential blend can change distant regions too. The chamfer and round formulas treat the two distances like perpendicular coordinates, so the intended corner profile changes when the surfaces meet at other angles.',
    experiment:'Set Center gap to 104 and Blend reach to 24. Probe (0, 0). A hard union gives zero there. Compare how far below zero each new join moves the field. Increase the gap to see when each bridge breaks.',
    rows:[
      ['polynomial-union','Quadratic smooth minimum',(d,k)=>join(d,k,(a,b,w)=>{
        const h=max(w-abs(a-b),0);
        return min(a,b)-h*h/(4*w);
      }),
      'Two surfaces merge smoothly where their distances differ by less than a chosen width. Outside that band the original minimum returns exactly.',
      'Even a local blend grows the outline. Two disks can form a bridge across a small gap.',
      'Check the thin connection at the center, then watch it break as the gap widens.',
      'Use a compact quadratic smooth minimum to round the joint. Preserve the exact input fields where the distance difference exceeds the blend width.',
      'At equal distances the value should drop by one quarter of the width. Beyond the blend band compare against the ordinary minimum.','smooth min smin polynomial blend'],
      ['exponential-union','Exponential smooth minimum',(d,k)=>join(d,k,(a,b,w)=>min(a,b)-w*log(1+exp(-abs(a-b)/w))),
      'The closer surface has more influence, but the other still contributes. This creates a continuous transition without a fixed cutoff.',
      'Adding many nearby copies can swell the result considerably. This is a poor match for strict dimensions.',
      'Increase the reach. Compare the outermost tips with the local quadratic blend.',
      'Blend distances with a numerically stable exponential smooth minimum. Keep each source radius fixed and report any growth.',
      'For equal inputs the value should fall by the width times ln(2). Test widely separated inputs for numerical stability.','log sum exp exponential smin metaballs'],
      ['chamfer-union','Chamfered union',(d,k)=>join(d,k,(a,b,w)=>min(a,b,(a+b-w)/sqrt(2))),
      'A third candidate surface cuts across the gap between the two outlines. A straight join replaces a sharp corner between perpendicular flat sides.',
      'Here the operands are curved, so the bridge is not a straight bevel. The normal changes abruptly at its ends.',
      'Look for the two changes of slope where the bridge meets the disks.',
      'Join the fields with a diagonal chamfer candidate. Keep the source profiles beyond the joint.',
      'Test two perpendicular planes first. Verify equal setbacks on both faces and inspect the new corners on curved inputs.','chamfer bevel union'],
      ['round-union','Rounded union',(d,k)=>join(d,k,(a,b,w)=>max(w,min(a,b))-hypot(max(0,w-a),max(0,w-b))),
      'Combining two distances as perpendicular legs draws a circular fillet where two flat faces meet at right angles.',
      'The resulting scalar can lose its distance accuracy around oblique or overlapping surfaces. Measure the final contour before using it as a length.',
      'Compare the bridge shoulders with the chamfered union.',
      'Use a rounded distance join where the two faces meet. Preserve the untouched field away from the join.',
      'Test perpendicular planes for tangent continuity. Compare the radius again at an oblique intersection.','fillet round merge field']
    ]
  });
  const tile=(x,y,n)=>boxDistance(x,y,.94-n/100,.56-n/100)-n/100;
  Object.assign(helpers,{tile});
  study({
    group:'Offsets and shells',selector:'Field edit',kind:'signed',question:'How can I add a rim without drawing a second path?',
    refs:'capsule treatment bounds',heading:'Select a band around the original outline',
    evidence:'A constant change to a true distance shifts the zero set by a predictable amount until pieces collapse or meet. Taking the absolute value folds inside onto outside. A second threshold then creates a centered ring. This study starts with a rounded rectangular tile measuring 1.88 by 1.12 units.',
    controls:[['Corner radius/4 48 2/%/Radius of the starting tile, before any field edit.',22],
      ['Offset width/3 30 1/%/Distance in hundredths of a unit on each affected side.',12]],
    experiment:'Set Offset width to 12. On the vertical centerline, find the sign changes near y = 0.44, 0.56 or 0.68. Compare the centered shell with the inner and outer rims.',
    rows:[
      ['field-inflate','Outward offset',(r,w)=>(x,y)=>tile(x,y,r)-w/100,
      'Subtracting a constant moves the zero line outward. Points just beyond the old surface now count as inside.',
      'An outward offset can seal narrow gaps between separate pieces. Tight corners also change curvature.',
      'Watch the top edge rise past its original height of 0.56.',
      'Expand the silhouette by subtracting a fixed amount from its signed distance. Preserve the center and verify clearance between neighbors.',
      'Measure an outward displacement equal to the offset on a straight edge. Check narrow gaps for accidental merges.','sdf inflate grow offset dilation'],
      ['field-inset','Inward offset',(r,w)=>(x,y)=>tile(x,y,r)+w/100,
      'Adding a constant selects the part that was already deep inside. The result is a smaller silhouette with the same center.',
      'Thin parts disappear once the inset exceeds their local depth. A small rounded corner can become sharp.',
      'Make the inset larger than the original corner radius and check the new inner corners.',
      'Inset the outline at a uniform distance. Keep the original center and avoid scaling the whole shape.',
      'Verify that both the horizontal and vertical spans decrease by twice the inset. Check the thinnest feature.','sdf erode shrink inset'],
      ['field-outer-stroke','Outer rim',(r,w)=>(x,y)=>{
        const d=tile(x,y,r);
        return max(-d,d-w/100);
      },'Keeping just the points between zero and a positive distance creates a rim outside the original silhouette.',
      'The rim grows the total bounds. A tight crop can cut it off.',
      'Find the cool center with a warm band only outside the old outline.',
      'Add an outer stroke by gating distances from zero to the requested width. Preserve the original interior.',
      'Test that the inner boundary matches the original path and the outer boundary is one stroke width farther out.','outside outline exterior stroke'],
      ['field-inner-stroke','Inner rim',(r,w)=>(x,y)=>{
        const d=tile(x,y,r);
        return max(d,-d-w/100);
      },'Selecting only the negative distances near zero moves the entire border inside the original bounds.',
      'A wide border can consume a small shape’s interior or erase a narrow notch.',
      'Raise the width and follow the fixed outer edge.',
      'Put the stroke entirely inside the signed shape. Preserve its outer dimensions.',
      'Check that the outer extrema remain fixed and that the inner edge retreats by one stroke width.','inside border interior stroke'],
      ['field-shell','Centered shell',(r,w)=>(x,y)=>abs(tile(x,y,r))-w/100,
      'Folding the field with absolute value puts equal distances on either side of the boundary. The same threshold now reaches both sides.',
      'The total stroke thickness is twice the threshold. An inner edge can vanish when there is too little room.',
      'Compare the two boundaries against the upper edge at y = 0.56.',
      'Center a signed-distance shell on the source path. Keep the path unchanged and choose half the desired thickness as the threshold.',
      'Probe inward and outward by equal amounts. Check that the corresponding distances match.','onion annular hollow signed boundary']
    ]
  });

  const print=(x,y)=>{
    const frame=boxDistance(x,y,.846,.361)-.2;
    const slot=hypot(x+.612,y)-.202;
    return max(frame,-slot);
  };
  Object.assign(helpers,{print});
  study({
    group:'Distance styling',selector:'Treatment',question:'How can I style the fill, outline and shadow from one reusable shape?',
    controls:[['Reach/4 36 2/%/Spread of the treatment in hundredths of a unit.',16],
      ['Strength/15 100 5/%/Control the contrast between the treatment and the paper.',85]],
    refs:'treatment smooth levelset',heading:'Reuse the field as a shape mask and a local ruler',
    evidence:'Valve’s distance texture technique stores a field sampled from artwork. Here an analytic label replaces that texture so the same edge logic is easier to inspect. The shadow is an offset, feathered layer, the glow an exterior falloff and the relief a directional treatment of an inner band. The demonstration uses no light transport or blur convolution.',
    experiment:'Compare the small circular hole across treatments. Raise Reach past 20. Check which effects cover the hole and which preserve its outline.',
    palette:'kiln',
    rows:[
      ['distance-outline','Bordered fill',(w,k)=>(x,y)=>{
        const d=print(x,y);
        return k/100*((1-smooth(w/100-.005,w/100+.005,d))-.46*(1-smooth(-.005,.005,d)));
      },'Two thresholds give the body and its outline independent shades. Both edges come from the same signed field.',
      'Small counters can fill in when the outer stroke reaches across the opening.',
      'Look at the high-value band around the opening and along the outer silhouette.',
      'Use two offset distance thresholds for the fill and border. Keep the original silhouette as the inner boundary.',
      'Compare border thickness on a straight side and on a curved end. Test the smallest hole at the final size.','outline stroke sdf border'],
      ['distance-glow','Distance glow',(w,k)=>(x,y)=>k/100*exp(-max(0,print(x,y))/(w/100)),
      'A falloff from the nearest edge creates a wide halo without gathering neighboring pixels.',
      'Two nearby bright edges do not add their contributions here. A true blur or light model gives a different result.',
      'Watch the glow approach the center of the circular cutout.',
      'Create an exterior glow using an exponential of the positive distance. Preserve a uniform fill inside.',
      'At one falloff length outside a flat edge expect about 37 percent of the peak. Compare a narrow gap with two nearby edges.','outer glow edge halo'],
      ['distance-shadow','Offset field shadow',(w,k)=>(x,y)=>{
        const a=1-smooth(-.006,.006,print(x,y));
        const shade=1-smooth(-w/100,w/100,print(x-.19,y+.17));
        return mix(.15,.83-.67*shade*k/100,1-a);
      },'A second sample taken up and left puts a soft copy down and right. The original mask hides the part beneath the object.',
      'The feather width stays uniform, so this cannot reproduce a shadow that widens with surface separation.',
      'Inspect the lower right edge and the opposite side inside the opening.',
      'Sample the same field at an offset to form a soft drop shadow. Preserve the solid body and keep the layer behind it.',
      'Check that only uncovered pixels reveal the shadow, including the opening. Verify that changing softness keeps the offset fixed.','drop shadow signed distance layer'],
      ['distance-emboss','Embossed edge',(w,k)=>(x,y)=>{
        const d=print(x,y),e=.003;
        const gx=(print(x+e,y)-print(x-e,y))/(2*e);
        const gy=(print(x,y+e)-print(x,y-e))/(2*e);
        const light=(gy-gx)/sqrt(2);
        return (.49+.46*k/100*light*smooth(-w/100,0,d))*(1-smooth(-e,e,d));
      },'Sampling the field on opposite sides estimates the outward direction. A fixed upper-left light makes opposing edges brighten and darken.',
      'At corners and equidistant ridges the direction can change suddenly. This suggests relief without changing the silhouette.',
      'Compare the lit edge of the opening with the lit outer edge.',
      'Add a directional bevel treatment using the signed field gradient. Keep the outline and flat center intact.',
      'Check opposite shading on surfaces facing toward and away from the light. Inspect the hole for reversed relief.','emboss bevel gradient finite differences']
    ]
  });
})();
