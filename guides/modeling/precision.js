(() => {
  'use strict';
  const {lesson,rhino}=window.meshLab;
  const derivatives=['Michigan Tech · Bézier derivatives and joins','https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/surface/bezier-der.html'];
  lesson({
    model:'continuity',group:'Smooth joins',question:'Why does a seam still catch the light when the two surfaces touch?',selector:'Conditions at the join',
    choices:['Position G0','Tangent G1','Velocity C1','Curvature G2','Acceleration C2'],
    defaults:[64,52],controls:[
      'Left handle/56 76 2/ hundredths/The distance from the left tangent control point to the seam.',
      'Shoulder depth/24 72 4/ hundredths/Lower the second control point back from the seam.'
    ],
    sources:[derivatives,['Michigan Tech · Geometric and parametric continuity','https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/curves/continuity.html'],
      ['Rhino · Position, tangent and curvature matches','https://docs.mcneel.com/rhino/mac/help/en-us/popup_moreinformation/continuity_descriptions.htm']],
    heading:'A smooth path and a smooth traversal ask different questions',
    evidence:'Two cubic Bézier profiles meet at the gold seam. Each travels from parameter 0 to 1. Turn measures the change of tangent direction. Speed ratio divides the right derivative length by the left. Signed curvature in inverse units measures how fast each tangent turns per unit of distance. These values come from the analytic profiles before meshing. Cyan lines show signed curvature with long spikes clipped for display. Gold lines trace the control polygons.',
    experiment:'Choose Front for a profile view. Step from G0 to G1 to remove the corner. Compare C1 and G2. Only one of these two examples preserves speed. The other matches the bend. Orbit to see the sampled surface.',
    pair:['tangent-join','curvature-join','Tangent vs curvature continuity','Read the signed curvature at the join. Look for the cyan marks crossing sides at the gold seam.'],
    rows:[
      ['position-join','Position continuity · G0','The two profiles end at the same point. Sweeping them in the same direction makes their edges meet along one whole line.',
        'Matching location still allows an abrupt turn. Even coincident edges can remain separate in the mesh unless they share vertices.',
        'Follow the gold control segments into the seam. Read the nonzero turn.',
        'Meet the two profiles at one shared endpoint. Preserve their outer anchors and the intended crease.',
        'Measure the gap at the join, sample the swept boundary and check shared vertex IDs if a continuous mesh is required.','geometric continuity corner'],
      ['tangent-join','Tangent continuity · G1','Aligning the handles on opposite sides of the endpoint makes both profiles travel in the same direction through the seam.',
        'The curve can switch from bending down to bending up abruptly. A moving object can also change speed at this join.',
        'The tangent turns by zero degrees. Compare the lengths of the two gold handles.',
        'Align the two profile tangents through their shared point. Keep the two handle lengths independently adjustable.',
        'Compare unit derivatives at the join. Then inspect signed curvature and a moving reflection for a remaining jump.'],
      ['velocity-join','First derivative continuity · C1','For these two cubics, equal opposite handles give equal travel per parameter step as well as a shared direction.',
        'Velocity can match while curvature jumps. Unequal degrees or different parameter intervals also change the handle rule.',
        'Check for zero turn and a speed ratio of one. Read both curvature values.',
        'Match the first derivatives of the adjoining curves in a common parameterization. Preserve the endpoint and outer anchors.',
        'Evaluate the two derivative vectors in the same units. Check heading, speed and the separate curvature change.'],
      ['curvature-join','Curvature continuity · G2','Matching the direction and signed bending rate makes a reflection flow across the profile more smoothly. The control handles can still have different lengths.',
        'Equal curvature does not make parameter speed equal. Coarse tessellation can also make a smooth source profile look faceted.',
        'The signed curvature values match. The speed ratio still differs from one.',
        'Match position, oriented tangent and signed curvature across the planar seam. Preserve the two outer anchors.',
        'Compare curvature on each side before tessellation. Inspect highlight flow on the final mesh under a moving light.','surface fairness curvature comb'],
      ['acceleration-join','Second derivative continuity · C2','Matching position, velocity and acceleration carries the local motion through the seam without a sudden change in either derivative.',
        'These constraints use more control freedom. A simple tangent match can leave more room to shape a tight corner.',
        'Check the ratio and curvature together. Change Left handle and follow the second control point on the right.',
        'Solve the first two right-hand controls from the left curve’s final velocity and acceleration. Keep both cubic spans in the same parameter interval.',
        'Verify the endpoint and both derivative vectors numerically from either side. Check the revised shoulder for overshoot.']
    ]
  });
  lesson({
    model:'spacing',group:'Sampling a curve',question:'Why does a smooth rail get lumpy when I convert it into polygons?',selector:'Sample placement',
    choices:['Parameter steps','Distance steps','Largest gap first'],defaults:[7,190],
    controls:['Spans/3 17//Use the same number of straight strips under every method.','Control height/110 230 10/ hundredths/Change the bend while both rail ends stay put.'],
    sources:[['Three.js · Curve sampling and cumulative length','https://threejs.org/docs/pages/Curve.html'],rhino('Polyline fitting and tolerances','convert'),derivatives],
    heading:'Decide whether uniform spacing or contour error matters most',
    evidence:'The pale cyan line follows the source cubic. Gold points mark the polygon samples. A chord is the straight line between two samples. The ratio compares longest and shortest chord. Estimated gap is the largest distance from 31 interior curve samples per interval to the matching chord. The measurement can miss a narrower peak. Largest gap first uses that same estimate to place a new point at each split.',
    experiment:'Choose Front and set Spans to 7. Compare distance steps against largest gap first. One gives similar widths, the other spends extra points in the tight bend. Raise the control height and repeat.',
    pair:['distance-sampling','adaptive-chords','Equal distances vs smaller gaps','Watch the pale curve above the tight bend and compare the estimated gaps at the same span count.'],
    rows:[
      ['parameter-sampling','Uniform parameter sampling','Even steps along a curve’s internal parameter are cheap to evaluate. Where its position changes faster, the same step covers more ground.',
        'Long chords can trim tight corners. Repeated features can bunch together where the parameter moves slowly.',
        'Compare the gold spacing around the left bend with the long run to the right.',
        'Sample the source curve at equal parameter increments. Preserve both endpoints and the specified number of spans.',
        'Compare chord lengths and estimate the largest departure from the original profile before exporting.'],
      ['distance-sampling','Arc-length sampling','A cumulative distance table lets each step cover roughly the same path length. This example inverts a table built from 1,024 small chords.',
        'Equal travel around a curve can produce unequal straight chords. A tight bend can still need more vertices for the silhouette.',
        'Look for a chord ratio near one, then check the gap at the bend.',
        'Resample by distance along the curve for evenly spaced attachments. Preserve the source shape, endpoints and interval count.',
        'Measure successive distances along a denser reference curve. Inspect the polygon error separately.','resample equally spaced'],
      ['adaptive-chords','Adaptive chord refinement','Adding each new point near the largest observed miss concentrates the budget where a straight segment cuts farthest across the curve.',
        'The search is greedy and sampled. It cannot certify a tolerance or guarantee the best possible distribution.',
        'Watch where the next gold point lands as Spans rises by one.',
        'Refine the worst sampled chord error first while keeping the two endpoints and the available polygon budget.',
        'Measure deviation on an independent, denser sample. Check minimum segment length and report any missed tolerance.','adaptive tessellation chordal deviation']
    ]
  });
  lesson({
    model:'arc',group:'Round profiles',question:'Why is a curved cutout slightly too wide even though its endpoints line up?',selector:'Arc definition',
    choices:['Ordinary quadratic','Cubic fit','Rational quadratic'],defaults:[110,8],
    controls:['Arc angle/65 130 5/°/Sweep around the same center and radius.','Spans/3 18//Sample each analytic curve with this many straight edges.'],
    sources:[['Michigan Tech · Exact circular arcs and rational weights','https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/NURBS/RB-circles.html'],
      ['Ahn and Kim · Bézier approximations to circular arcs','https://www.sciencedirect.com/science/article/pii/S037704279700037X'],
      ['Michigan Tech · How spline weights affect shape','https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/NURBS/NURBS-mod-weight.html']],
    heading:'Separate the error in the curve from the error in the mesh',
    evidence:'All three curves use a radius of 2.15 and the same endpoint tangents. The ordinary and rational quadratics share the same control points. Their middle weights differ. The cubic is an endpoint-tangent fit constrained to meet the circular midpoint. The guide samples 257 positions for curve error. Mesh error checks vertices and the nearest point to the center on each straight chord. Both report the largest absolute radius error as a percentage of the target radius.',
    experiment:'Choose Front. Set Arc angle to 120° and look for the pale reference circle. Switch to Rational quadratic and change Spans. The source stays circular while its straight-edged approximation changes.',
    rows:[
      ['quadratic-arc','Polynomial quadratic arc','The tangent lines at the two ends meet at one control point. A quadratic with ordinary weights follows those directions while bowing toward that point.',
        'The curve bulges beyond the circle. Adding polygon samples converges to the same oversized profile.',
        'Raise Arc angle. Look for the middle of the rail above the cyan reference.',
        'Use a quadratic Bézier span through the two end positions with its control point at the tangent intersection. Preserve both tangents.',
        'Compare the profile’s midpoint radius and maximum radial error with the intended circular outline.'],
      ['cubic-arc','Cubic circle approximation','Two tangent handles add enough freedom to meet the circle again at the midpoint. Here each handle is four thirds of the radius times the tangent of one quarter of the arc angle.',
        'A small error remains between the anchors. This midpoint fit is one choice among several approximations.',
        'Read the small curve error even when the reference and the surface look coincident.',
        'Fit a symmetric cubic to the circular span for a tool that accepts polynomial paths. Preserve the two end tangents and circular midpoint.',
        'Sample the radius between the midpoint and each endpoint. Split the arc further if the measured error exceeds the target.'],
      ['rational-arc','Rational quadratic arc','Weighting the middle control by the cosine of half the sweep angle places the entire analytic curve on the circle. Both endpoint weights stay at one.',
        'Straight export edges still cut inside the arc. A single span of this form becomes awkward as the sweep approaches a half turn.',
        'Lower Spans to three. The curve error still rounds to zero while the mesh error grows.',
        'Preserve the circular section as a weighted rational quadratic. Keep its radius, center and tangent endpoints when choosing export resolution.',
        'Measure radius on the source curve and chord deviation on the exported mesh separately. Check where the arc joins neighboring spans.','NURBS conic exact CAD arc']
    ]
  });
})();
