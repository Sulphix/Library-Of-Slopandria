(() => {
  'use strict';
  const {lesson,blender,rhino,refs}=window.meshLab;
  const mtu='https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/';
  const rail=rhino('Sweeping sections along one rail','sweep1'),loft=rhino('Loft profiles and seams','loft');
  const helix=rhino('Constant and changing helix radii','helix');
  lesson({
    model:'spline',group:'Drawing a rail',question:'Should a smooth cable pass through every point I place?',selector:'Curve rule',
    choices:['Polyline','Bézier','Catmull–Rom','B-spline'],
    defaults:[111,7],controls:['Handle height/45 150 3/ hundredths/Spread the two interior controls apart.','Samples per third/2 16//Change the straight spans used to display the path.'],
    sources:[['Michigan Tech · Constructing Bézier curves',mtu+'Bezier/bezier-construct.html'],
      ['Michigan Tech · B-spline behavior',mtu+'B-spline/bspline-curve-prop.html'],
      ['Yuksel, Schaefer & Keyser · Catmull–Rom parameterization','https://www.cemyuksel.com/research/catmullrom_param/']],
    heading:'Control points can guide a path or pin it in place',
    evidence:'Gold segments show the same four controls. The cubic Bézier uses all four in one span. The uniform Catmull–Rom curve passes through them and repeats the end controls for its tangents. The clamped quadratic B-spline has two spans meeting at the middle knot. More samples only refine the displayed tube.',
    experiment:'Choose Front. Follow the centerline near the two gold bends. Increase Samples per third and see which paths continue to miss those bends.',
    pair:['bezier-rail','catmull-rail','Bézier vs Catmull–Rom','Compare the height of the curves at the interior controls. The endpoints stay fixed.'],
    rows:[
      ['polyline-rail','Polyline rail','A straight segment between each pair of points follows every landmark and leaves a distinct change of direction.',
        'Adding samples along a straight segment cannot round its corners. Thick sweeps can overlap at sharp bends.',
        'Compare the hard turns in the tube with the gold segments.',
        'Join the rail anchors with straight spans. Preserve each anchor and the cross-section.',
        'Check that every span is collinear with its two anchors. Inspect the joins for overlapping sections.'],
      ['bezier-rail','Cubic Bézier rail','The two interior handles steer the start and end tangents. The curve can turn gently without reaching the handles.',
        'A handle is unsuitable as a guaranteed attachment point. Moving it changes the whole span.',
        'Find the gap between each gold bend and the tube.',
        'Fit one cubic Bézier rail through the endpoints using the interior points as handles. Preserve the endpoint positions.',
        'Compare the first and last tangent directions with their handles. Verify sufficient clearance from nearby parts.'],
      ['catmull-rail','Catmull–Rom rail','Neighboring anchors determine the tangent at each interior point. A smooth path can therefore pass through all the anchors.',
        'Uniform spacing in the parameter can make unevenly spaced anchors overshoot. Check tight turns for loops.',
        'The tube passes through both inner bends of the gold cage.',
        'Interpolate the specified anchors with Catmull–Rom segments. Preserve their order and the tube radius.',
        'Verify the curve reaches every anchor and inspect for overshoot, self-crossing or an abrupt end tangent.'],
      ['bspline-rail','Clamped B-spline rail','Overlapping basis functions blend nearby controls. Clamping fixes both ends while the curve rounds the interior.',
        'The degree and knot sequence matter. Repeated interior knots can reduce smoothness.',
        'Compare the central crossing with the Bézier version. The same handles have a different influence.',
        'Build a clamped quadratic B-spline using the four rail controls and a midpoint knot. Keep the two endpoint anchors.',
        'Check endpoint interpolation and tangent continuity where the spans meet. Compare the interior reach against the clearance envelope.']
    ]
  });
  lesson({
    model:'section',group:'Swept profiles',question:'How do I turn the same path into a cable, rail or ribbon?',selector:'Section',
    defaults:[22,25],controls:['Profile scale/11 32/ hundredths/Change the size of the section while keeping its centerline.','Path spans/8 44//Control how often a new section is placed.'],
    sources:[rail,loft],heading:'The path steers the shape. The profile supplies its section.',
    evidence:'A sweep places a sequence of profiles along a path. This model estimates the local tangent from adjacent points and projects the previous section’s up direction onto the new perpendicular plane. Watch the amber stripe to inspect that transport. Other frame rules can twist differently.',
    experiment:'Use the same profile scale. Orbit toward the end marked in gold. Compare section complexity, then increase Path spans without changing the number of corners around a section.',
    rows:[
      ['round-sweep','Round tube sweep','A ring perpendicular to the local path forms a tube. A circular profile makes small rotations around the path hard to notice.',
        'A tube wider than the local bend radius can intersect itself on the inside of a turn.',
        'Compare the end ring with the amber band on the outside of the bend.',
        'Sweep a circular section along the guide rail. Preserve the centerline and specified radius.',
        'Sample cross-sections near both bends. Check radius, inward overlap and consistent endpoint caps.'],
      ['square-sweep','Rectangular rail sweep','A square section makes changes of orientation visible along its four long edges.',
        'A tangent alone leaves the roll undetermined. A sudden frame flip can twist a straight rail.',
        'Follow one long corner from the near cap to the far bend.',
        'Sweep a square bar using a continuous profile frame. Keep the path and bar dimensions fixed.',
        'Check corner continuity and right angles in perpendicular sections. Look for an unexpected half-turn.'],
      ['ribbon-sweep','Ribbon sweep','A thin rectangular profile produces broad faces and narrow sides. A small roll changes how wide the ribbon appears.',
        'A coarse sweep can show sharp changes of direction across its broad face.',
        'Orbit until the broad face disappears and only the thin edge remains.',
        'Sweep a thin ribbon along the path. Keep its long edge aligned with the chosen up direction as closely as possible.',
        'Inspect both edges for crossings and check thickness and roll at the tightest turn.'],
      ['fluted-sweep','Fluted profile sweep','Alternating outer and inner radii create channels that continue along the rail without modeling each groove separately.',
        'Tight grooves need adequate resolution. A concave end cap can fill incorrectly with a naïve corner fan.',
        'Look into the near cap and trace one recessed channel.',
        'Carry a fluted profile along the rail with matching ridge indices. Preserve the outer envelope.',
        'Count the same ridges at both ends. Check the concave cap and the narrow valleys along the inside turn.']
    ]
  });
  lesson({
    model:'lathe',group:'Rotating a profile',question:'How do I build a ring or spring from a cross-section?',selector:'Sweep',
    defaults:[19,45],controls:['Tube radius/9 28/ hundredths/Change the octagonal profile radius.','Total rotation steps/20 80 5//Share this sample count across all turns.'],
    sources:[rhino('Revolving a profile','revolve'),helix],heading:'The difference between a closed turn and a screw',
    evidence:'A revolution rotates a profile about a line. Adding vertical travel makes a helix. The tapered spring also reduces its center radius during the turn. The springs climb two units in two and a half turns, so their pitch is 0.8 units per turn. The section stays in a rotating radial plane.',
    experiment:'Inspect the gold section. Compare the number of edges used for a single turn at a fixed total step count. Reduce the step count to reveal the polygonal approximation.',
    rows:[
      ['revolved-profile','Surface of revolution','Rotating a section through a complete turn and joining the last band to the first gives a continuous ring.',
        'Profiles that cross the rotation axis can create overlapping surfaces or collapsed faces.',
        'Choose Top to inspect the inner and outer arcs. Check borders should find no seam.',
        'Revolve the closed profile through one turn around the vertical axis. Keep the hole diameter and join the seam.',
        'Check for a single connected surface with no open edges, duplicate start ring or collapsed inner faces.'],
      ['screw-sweep','Screw sweep','Moving upward by a fixed amount per revolution separates consecutive turns into a spring.',
        'When the pitch approaches the profile diameter, adjacent turns may touch or cross.',
        'Compare the vertical gap between turns with the visible profile thickness.',
        'Sweep the profile along a constant-radius helix. Preserve the pitch, end positions and winding direction.',
        'Measure the rise over a full turn. Check the closest gap and the two end caps.'],
      ['conical-helix','Conical helix','Changing the radius as the profile climbs makes a spring that narrows toward one end.',
        'A very small end radius can bring the profile over the axis and reverse part of the tube.',
        'Use Top to see the changing radius and Front to inspect the pitch.',
        'Taper the helix radius along its height. Keep the vertical pitch and wire section unchanged.',
        'Measure both centerline radii, compare rise per turn and inspect the narrow end for interference.']
    ]
  });
  lesson({
    model:'loft',group:'Lofting sections',question:'How do I take a round duct into a square opening?',selector:'Loft construction',
    defaults:[92,98],controls:['Top half-width/62 114 2/ hundredths/Set the spacing from the center to each side of the upper square.','Half-height/60 130 2/ hundredths/Set the vertical distance from the center to each end.'],
    sources:[loft,rail],heading:'Make intermediate sections control the transition',
    evidence:'A loft passes through a series of profile sections. The two end rings here use 24 corresponding positions. The first example interpolates directly. One comparison offsets the middle sections in depth and another changes their aspect ratio. The resulting mesh samples the transition in twelve bands.',
    experiment:'Switch to Top and compare the amber middle band with both gold rims. Orbit to the side to see whether the transition follows a straight line.',
    rows:[
      ['ruled-loft','Ruled loft','A straight connection between each pair of corresponding boundary points gives a direct transition from one section to another.',
        'Straight generators can leave visible changes in slope at the end sections. Mismatched starting points twist the result.',
        'Follow a longitudinal wire from the round base to the square rim.',
        'Join the two profiles with straight generators. Preserve the end contours and align their starting points.',
        'Check that each connecting path is straight and no adjacent paths cross. Inspect the corner transitions.'],
      ['offset-loft','Offset section loft','Shifting the intermediate sections bends the center path while leaving the openings fixed.',
        'A large sideways shift over a short span can produce a sharp bend and crowded faces.',
        'Choose Top and see where the amber band sits behind the two rim centers.',
        'Introduce offset middle sections so the transition clears the obstruction. Keep the two end profiles in place.',
        'Compare the endpoint positions, minimum clearance and the tangent direction where each section meets its neighbor.'],
      ['shaped-loft','Shaped intermediate loft','Changing the width and depth of the middle sections gives the transition a waist on one axis and a bulge on the other.',
        'Narrowing one dimension and widening another does not automatically preserve area.',
        'Compare the waist from Front and along the side. The two silhouettes change in opposite directions.',
        'Shape the transition with intermediate aspect ratios. Preserve the end rings and their orientation.',
        'Measure both dimensions at the waist. Check section area separately if flow capacity matters.']
    ]
  });
})();
