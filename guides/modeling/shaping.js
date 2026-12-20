(() => {
  'use strict';
  const {lesson,blender}=window.meshLab;
  const sculpt=['Blender · Sculpt brush behavior','https://docs.blender.org/manual/en/5.2/sculpt_paint/sculpting/brushes/brushes.html'];
  const proportional=['Blender · Proportional editing','https://docs.blender.org/manual/en/latest/editors/3dview/controls/proportional_editing.html'];
  const radius='Brush radius/57 156 3/ hundredths/Measure from the center in the original horizontal plane.';
  const strength='Strength/20 95 5/%/Scale the influence before applying one brush action.';
  const simple=blender('Simple deform','modifiers/deform/simple_deform');
  lesson({
    model:'falloff',group:'Falloff around a point',question:'How can I pull a broad hill instead of a sharp bump?',selector:'Falloff',
    choices:['Linear','Smooth','Spherical','Root','Steep center'],defaults:[132,92],
    controls:[radius,'Lift/30 140 2/ hundredths/Keep the center height identical across curves.'],
    sources:[proportional,sculpt],heading:'Same center, same radius, different slopes',
    evidence:'Each weight depends on normalized distance from the center. Outside the circle the edit is zero. Inside, this example compares a straight ramp, a cubic smoothstep, a circular arc, a square root and a mirrored circular arc. These are explicit teaching curves. A tool with the same preset name may implement a different formula.',
    experiment:'Set Lift to 100. Compare the halfway values, then orbit almost to ground level. Linear and Smooth agree at halfway but differ near the center and outer boundary.',
    pair:['linear-falloff','smooth-falloff','Linear vs smooth falloff','Compare the peak and the transition to the flat grid. Both give 50% lift at half radius.'],
    rows:[
      ['linear-falloff','Linear falloff','An equal loss of influence per unit of distance gives the raised patch a straight-sided cross-section.',
        'The constant slope stops abruptly at the edge and changes direction at the peak.',
        'Choose Front and trace the straight line from the peak to the outer ring.',
        'Apply a linear radial weight to the lift. Preserve the requested center height and radius.',
        'Sample at one quarter, half and three quarters of the radius. Expect 75%, 50% and 25% of the center displacement.'],
      ['smooth-falloff','Smooth falloff','A cubic ease starts and ends with a level tangent. The surface rounds over at the peak and meets the floor gently.',
        'The middle becomes steeper to make up the lost slope. A sharp design line may become too soft.',
        'Compare the first and last grid rows with the linear mound.',
        'Use a smoothstep falloff for a soft mound. Preserve its center and zero the influence at the same outer radius.',
        'Verify the ideal weight has zero slope at both ends and half influence at the midpoint. Inspect the sampled rim.'],
      ['sphere-falloff','Spherical falloff','A circular cross-section keeps the weight high near the center and drops quickly at the outside.',
        'The outer slope becomes very steep. With a sparse mesh the final row can turn into a visible ledge.',
        'At half the radius the height is about 87% of the peak.',
        'Use a circular falloff arc to create a full crown. Keep the radius and center height unchanged.',
        'Check the halfway weight against the square root of three quarters. Inspect the perimeter for an abrupt lip.'],
      ['root-falloff','Root falloff','Taking the square root of the remaining linear weight gives a fuller middle than a straight ramp.',
        'The slope grows rapidly near the outside. A sharp outer transition may need a second smoothing pass.',
        'Compare the 71% halfway height with Linear and Spherical.',
        'Apply the square root of remaining influence to the same radial edit. Preserve the center and footprint.',
        'Confirm a halfway weight near 0.707 and inspect the outer row at the final mesh resolution.'],
      ['steep-falloff','Sharp central falloff','Reflecting the circular arc concentrates the edit near the center. Most of the surrounding grid barely lifts.',
        'A sparse grid may place too few samples under the narrow tip.',
        'Look at the small half-radius reading and the steep center spike.',
        'Use a steep central falloff for a narrow peak. Preserve the original footprint and avoid moving distant vertices.',
        'Check that the half-radius weight is about 0.134 in this profile. Inspect the first ring for collapsed faces.']
    ]
  });
  lesson({
    model:'brush',group:'Sculpting actions',question:'Do I need to add volume, pull a point or sharpen a fold?',selector:'Brush action',
    defaults:[126,80],controls:[radius,strength],sources:[sculpt,['Blender · How a sculpt brush acts','https://docs.blender.org/manual/en/latest/sculpt_paint/sculpting/introduction/brush.html']],
    heading:'One dab can move the same points in different directions',
    evidence:'Each study starts with the same rippled patch. A smooth radial mask weights one stationary dab. Inflate follows averaged normals, Flatten approaches a chosen plane, Grab applies one translation and Pinch draws points toward an axis. The crease example combines an inward pull with a downward displacement. Production brushes can also depend on stroke history and pressure.',
    experiment:'Keep radius and strength fixed. Orbit from Top to Front and compare the center height with the spacing of adjacent wires. The gold point follows the original center vertex.',
    pair:['pinch-dab','crease-dab','Pinch vs crease','Inspect the wire spacing and the height of the gold point. Only the crease lowers the center.'],
    rows:[
      ['inflate-dab','Inflate brush','Each point moves outward along its own surface normal. Sloping sides broaden as the crown rises.',
        'Inflating opposite sides of a narrow gap can close it. Check nearby surfaces before increasing strength.',
        'Look at how the sides spread as well as how far the peak rises.',
        'Inflate the selected area along local surface normals. Keep the boundary of the brush stationary.',
        'Compare displacement directions with the starting normals and check clearance to adjacent geometry.'],
      ['flatten-dab','Flatten brush','Moving samples toward a common plane lowers points above it and can lift those below it.',
        'A poor plane choice can erase an intended slope or leave a raised border.',
        'Choose Front and compare the central plateau with the neighboring slope.',
        'Flatten the selected crown toward a defined reference plane. Preserve all points outside the brush.',
        'Measure the remaining distance to the chosen plane and inspect the transition around the edge.'],
      ['grab-dab','Grab brush','A shared translation vector pulls the central area sideways. The falloff lets the outer grid stay put.',
        'A large grab on a small patch can stretch or invert neighboring faces.',
        'Track the gold point as it moves sideways from the centerline.',
        'Move the crown along a specified drag vector with proportional influence. Keep the outer support points fixed.',
        'Check displacement at the center and rim. Look for reversed faces and excessive stretch on the trailing side.'],
      ['pinch-dab','Pinch brush','Points move toward the central axis without changing their heights here. The narrowing grid makes the ridge look sharper.',
        'Repeated pinching can crowd vertices until further edits become unstable.',
        'Choose Top to inspect the small cells around the gold point.',
        'Pinch the neighboring samples toward the target axis without changing their height. Preserve points outside the radius.',
        'Compare distances to the axis and confirm the minimum cell size stays usable.'],
      ['crease-dab','Crease brush','Drawing points inward while pressing the center down builds a narrow indentation with gathered sides.',
        'At high strength the fold can turn inside out or become too dense for later smoothing.',
        'Watch the center descend while its neighboring rows converge.',
        'Combine a negative sculpt stroke with inward pinching to form the crease. Keep the outer profile.',
        'Inspect depth and width in cross-section. Check for inverted faces, gaps and accidental self-contact.']
    ]
  });
  lesson({
    model:'mask',group:'Protecting a sculpt',question:'How do I keep one part still while sculpting next to it?',selector:'Mask rule',
    defaults:[129,84],controls:[radius,'Lift/30 132 3/ hundredths/Apply the same unmasked lift to the patch.'],
    sources:[['Blender · Masking and face sets','https://docs.blender.org/manual/en/5.2/sculpt_paint/sculpting/introduction/visibility_masking_face_sets.html'],proportional],
    heading:'A mask multiplies brush influence',
    evidence:'The dark faces mark the more protected side. The first example blocks the left half, the second grades the allowed movement across the width, and the third permits one quarter of the movement on the front half. The final displacement equals brush lift times radial weight times the allowed fraction.',
    experiment:'Compare the two sides at equal distance from the center. Use Front for the left-to-right masks, then turn to see how partial protection allows the front to move.',
    rows:[
      ['hard-mask','Hard sculpt mask','A zero weight freezes protected points. The active side can move right up to the boundary.',
        'An abrupt switch between fixed and moving vertices can stretch a narrow row of faces.',
        'The left half remains flat. Inspect the first moving column beside it.',
        'Mask the fixed side completely and apply the lift only to the free side. Keep the attachment boundary in place.',
        'Compare protected coordinates before and after the edit. Inspect the first unmasked row for folding.'],
      ['graded-mask','Gradient mask','An influence ramp gives neighboring points progressively more freedom, spreading the transition across the mesh.',
        'A soft gradient can move details that must stay precisely anchored.',
        'Compare points equally far left and right of the center.',
        'Fade brush influence across the specified transition zone. Preserve the radial falloff and the fixed outer edge.',
        'Check the sampled weight changes continuously across the band and verify the endpoints.'],
      ['partial-mask','Partial mask','Keeping a nonzero fraction of the brush effect lets protected forms follow the larger change without moving as far.',
        'Partial protection cannot guarantee an exact fit at a joint or seam.',
        'Orbit to compare the darker front half with the fuller rise at the back.',
        'Restrict the protected side to a fraction of the same sculpt displacement. Preserve the common brush center and radius.',
        'Compare matched points at equal radial distance. Verify the protected displacement is one quarter in this study.']
    ]
  });
  lesson({
    model:'transform',group:'Deforming a solid',question:'How do I bend a part without twisting its cross-section?',selector:'Deformation',
    defaults:[69,10],controls:['Amount/12 96 3/%/Scale the selected operation against its own example range.','Vertical spans/2 24//Change how many cross-sections sample the deformation.'],
    sources:[simple,blender('Shear','meshes/editing/mesh/transform/shear')],heading:'Use the centerline and the section to tell transformations apart',
    evidence:'This column starts as a straight rectangular bar. Twist rotates its sections, bend moves their centers along an arc, taper changes their scale and shear slides them sideways. Stretch lengthens the bar and narrows its middle in this model. Amount is a fraction of the example operation’s range. It is not a shared physical unit.',
    experiment:'Track the long amber strip. Compare the centerline and corner positions from Front and Top. Increase Vertical spans to see which operations actually need intermediate rows.',
    pair:['bar-bend','bar-shear','Bend vs shear','Watch the end faces. The bend rotates them, while the shear keeps the horizontal sections parallel.'],
    rows:[
      ['bar-twist','Twist deformation','Rotating each slice by an angle proportional to height makes the side strip wind around a straight axis.',
        'A sparse mesh connects distant rotations by straight chords and can lose width between slices.',
        'Choose Top to see the section angles accumulate from bottom to top.',
        'Twist the bar around its length axis. Lock the lower section and preserve the section sizes.',
        'Check the rotation at each end and compare the profile at sparse and dense resolutions.'],
      ['bar-bend','Bend deformation','Each cross-section rotates as its center follows an arc. Inner edges compress and outer edges stretch.',
        'A tight bend can collapse the inside wall when the radius approaches the section width.',
        'Choose Front and inspect how the outer corners travel farther than the inner ones.',
        'Bend the bar around a specified arc while keeping its section shape and centerline length.',
        'Measure the sampled centerline against the intended arc. Check the inner radius and section spacing.'],
      ['bar-taper','Taper deformation','Scaling each section gradually along the axis narrows the upper end while keeping the centerline straight.',
        'Scaling a section through zero collapses it and can reverse its orientation.',
        'The base stays fixed while both upper dimensions shrink.',
        'Taper the part uniformly toward its far end. Preserve the base section and overall length.',
        'Measure the two end dimensions and verify a linear progression of positive section scales.'],
      ['bar-shear','Shear deformation','Horizontal sections slide sideways in proportion to height. Their sizes and orientations stay the same.',
        'The long side edges become longer. A shear cannot substitute for rotating a rigid part.',
        'Compare the parallel top and bottom faces with the leaning sides.',
        'Apply a shear around the middle plane. Keep the length-axis height and the end faces parallel.',
        'Compare both end widths, their signed offsets and the stationary midpoint plane.'],
      ['bar-stretch','Stretch with a waist','The example lengthens the part and narrows its center more than its ends. The waist makes the pull visible.',
        'This artistic rule does not conserve volume or predict the response of a real material.',
        'Compare the center width with the two end widths.',
        'Stretch the part along its length with a smooth middle contraction. Preserve the end widths and centerline.',
        'Measure length and the minimum cross-section. Check the waist from two perpendicular views.']
    ]
  });
  lesson({
    model:'stack',group:'Modifier order',question:'Why does changing the order of two modifiers change the shape?',selector:'Order',
    choices:['Twist then split','Split then twist'],defaults:[132,3],
    controls:['Twist angle/30 168 3/°/Rotate the top relative to the base.','Refinement levels/1 4//Use the same linear subdivisions in both orders.'],
    sources:[simple,blender('Modifier stack order','modifiers/introduction')],heading:'A nonlinear edit sees only the points available at that stage',
    evidence:'The starting block has a top and a bottom but no middle row. A twist evaluated first moves only those two rings. Later linear subdivision fills their straight chords. With subdivision first, every intermediate row receives its own rotation. The count after both steps is the same.',
    experiment:'Set the angle to 150 degrees. Increase Refinement levels from one to four. Compare the measured maximum distance from the center axis at half height.',
    rows:[
      ['twist-before-split','Twist before subdivision','Rotating the two ends of a coarse block connects their corners by chords. Later splits leave the narrow middle in place.',
        'More downstream geometry cannot recover an intermediate rotation that was never sampled.',
        'Watch the narrow waist as the angle grows. More levels add lines but keep the measured radius.',
        'Evaluate the twist on the original low-resolution cage before the linear split. Keep both end profiles.',
        'Check the middle radius at two refinement levels. Confirm the chordal silhouette persists.'],
      ['split-before-twist','Subdivision before twist','Creating intermediate points first lets each ring rotate by its own angle. The middle retains the original corner radius.',
        'Fine upstream subdivision increases the number of vertices processed by every later deformation.',
        'Compare the unpinched center and the same face count with the opposite order.',
        'Refine the cage before applying the nonlinear twist. Preserve end rotations and section dimensions.',
        'Check the corner radius halfway up the bar and compare the silhouette at the target output resolution.']
    ]
  });
})();

(() => {
  'use strict';
  const {lesson,blender}=window.meshLab;
  lesson({
    model:'lattice',group:'Free-form deformation',question:'How can a coarse cage steer a much denser model?',selector:'Cage basis',
    choices:['Linear','Quadratic','Cubic'],defaults:[136,14],
    controls:['Corner pull/24 180 4/ hundredths/Shift the upper-right column of control points to the right.','Model bands/4 28 2//Change model sampling independently of the cage.'],
    sources:[['Sederberg & Parry · Free-form deformation of solid geometric models','https://people.eecs.berkeley.edu/~sequin/CS285/PAPERS/Sederberg_Parry.pdf#page=1'],
      blender('Lattice deformation','modifiers/deform/lattice')],
    heading:'The control lattice and the model have separate resolutions',
    evidence:'In this Bernstein-basis deformation, the front and back displacements match. For coordinates u and v between zero and one, the upper-right contribution is (u × v) raised to the cage degree. At the center, one unit of control motion contributes 1/4, 1/16 or 1/64 of a unit. The front cage is gold.',
    experiment:'Set Corner pull to 100. Compare the calculated displacement at the exact center of the cage. Increase Model bands to smooth the sampling while leaving that displacement unchanged.',
    rows:[
      ['linear-lattice','Linear lattice','Moving one corner of a two-by-two face influences the whole interior through products of linear weights.',
        'With only corner controls, a focused local bulge can affect a large part of the object.',
        'The central area leans toward the displaced gold corner.',
        'Deform the model inside a linear lattice with matching front and back controls. Preserve the opposite edges.',
        'At the center verify one quarter of the corner displacement. Check the unaffected cage edges.'],
      ['quadratic-lattice','Quadratic lattice','An extra row and column of controls reduces this corner’s influence toward the middle of the cage.',
        'More controls do not create more mesh samples. A coarse model can still show straight spans.',
        'Look at the gold middle rows and compare the center shift with the linear cage.',
        'Use a quadratic Bernstein cage to localize the upper corner edit. Keep the middle control rows at rest.',
        'Check the center response against one sixteenth of the pull and inspect the near-corner profile.'],
      ['cubic-lattice','Cubic lattice','With the other controls fixed, the cubic corner weight decays faster toward the opposite sides.',
        'At very low model resolution a narrow change near the corner may barely appear.',
        'Compare the movement at the tip with the small center shift.',
        'Use a cubic Bernstein lattice for concentrated corner shaping. Preserve the stationary control points and the original topology.',
        'Check the center displacement against one sixty-fourth of the pull. Inspect the nearest modeled surface at two resolutions.']
    ]
  });
  lesson({
    model:'conform',group:'Wrapping onto a surface',question:'Why does wrapping a patch onto a curved part change its footprint?',selector:'Projection',
    choices:['Along Z','Nearest surface','Along patch normal'],defaults:[11,158],
    controls:['Outward gap/0 30/ hundredths/Offset each hit outward along the sphere normal.','Target radius/130 190 2/ hundredths/Keep the source plane fixed and change the matching sphere.'],
    sources:[blender('Shrinkwrap projection methods','modifiers/deform/shrinkwrap','5.0')],
    heading:'Pick a direction and check for missed rays',
    evidence:'The gold outline is a source plane tilted by 12 degrees. The cyan arc traces a spherical target. A fixed-axis ray and a ray perpendicular to the plane can miss the sphere. Misses remain at the source. The nearest point on a sphere lies along the direction from its center to the source point. The gap is applied after projection.',
    experiment:'Set Outward gap to zero. Compare the footprint from Front and the depth from an oblique angle. Lower the target radius and check the number of hits. Look for an unprojected corner.',
    rows:[
      ['axis-project','Axis projection','Parallel rays along Z can transfer a flat pattern onto a round shell while preserving the original X and Y coordinates at zero gap.',
        'Rays outside the target silhouette have no intersection. A radial gap also moves hit points in X and Y.',
        'Set the gap to zero and choose Front. Compare the projected boundary with the gold source.',
        'Cast rays along the chosen axis onto the host. Keep the source footprint at zero gap and report any misses.',
        'Compare projected coordinates in the two transverse axes. Verify the selected intersection lies on the host.'],
      ['nearest-surface','Nearest surface point','Each point takes the shortest route to the target. On a sphere those routes converge toward its center and can shrink the patch.',
        'Near opposing surfaces the nearest point can jump to an unintended side.',
        'Inspect how the side corners move inward relative to the gold outline.',
        'Wrap the patch by closest surface point. Preserve connectivity and add the specified normal offset only after finding the targets.',
        'Verify the gap at sampled points. Inspect area changes and ensure no vertices crossed to the wrong side.'],
      ['normal-project','Source-normal projection','Casting perpendicular to the tilted source shifts the hit locations sideways compared with a global-axis projection.',
        'A ray can miss at the edge of a curved target. Leaving the original point in place stretches its neighbors.',
        'Change Target radius and look at the far-right corners and hit count.',
        'Project along each source normal onto the intended side of the host. Keep the source mesh topology and flag missed rays.',
        'Inspect the ray directions and check every projected point against the target. Review any missed corners before accepting the shape.']
    ]
  });
  lesson({
    model:'displace',group:'Moving surface detail',question:'Why do the same ridges lean differently on a curved wall?',selector:'Displacement',
    choices:['Fixed vertical','Radial','Along normals'],defaults:[26,14],
    controls:['Peak displacement/6 40 2/ hundredths/Scale the same repeating field on all three surfaces.','Height samples/8 32 2//Set the number of intervals along the open tube.'],
    sources:[blender('Displacement directions','modifiers/deform/displace','5.0')],
    heading:'A scalar amount still needs a direction',
    evidence:'One repeating signal is evaluated at the original wall points. The demonstrations use a vertical vector, an outward vector from the axis, or a normalized average of neighboring face normals. Only the last follows the local slope. The coarse sampling itself can create apparent patterns.',
    experiment:'Keep Peak displacement fixed. Set Height samples to 24 and compare the outline of the narrow waist against the open upper rim. Switch to Normals to inspect the resulting faces.',
    rows:[
      ['axis-displace','Fixed-axis displacement','Moving every point parallel to the same axis changes height without changing the horizontal coordinates.',
        'Where the surface runs nearly parallel to that direction, points can slide past or crowd one another.',
        'Choose Top and compare the outer circle with the wavy upper edge in Front.',
        'Displace the sampled wall along one fixed axis. Keep the original sampling coordinates and field.',
        'Verify both transverse coordinates stay fixed and inspect faces for inversions where the signal changes fastest.'],
      ['radial-displace','Radial displacement','Moving outward from a common axis changes the radius while leaving each horizontal ring at its original height.',
        'On the axis there is no unique radial direction. On a tapered surface the radius ignores the slope.',
        'The mouths develop a scalloped edge while their points remain level.',
        'Displace away from the tube axis using the original signal. Preserve the height of every vertex.',
        'Compare the height of each ring before and after. Inspect the narrow section for self-contact.'],
      ['normal-displace','Vertex-normal displacement','Moving along the original local normal lets ridges stand away from sloping parts as well as vertical ones.',
        'Poor normals or large offsets near a concavity can make nearby ridges cross.',
        'Look at the shoulder where outward and upward motion combine.',
        'Use the undeformed vertex normals to displace the surface. Keep the sampling field and source topology fixed.',
        'Compare displacement directions with the starting normals and inspect tight regions for crossings or cracks.']
    ]
  });
})();
