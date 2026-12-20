(() => {
  'use strict';
  const {lesson,blender,rhino,refs}=window.meshLab;
  refs.subdivision=blender('Levels, edge loops and creases','modifiers/generate/subdivision_surface');
  lesson({
    model:'subdivide',group:'Subdivision rules',question:'Why did adding more polygons also make the corners round?',selector:'Refinement',
    choices:['Simple split','Catmull–Clark','Loop triangles'],defaults:[2,78],
    controls:['Levels/1 3//Each pass operates on the result of the previous pass.','Upper half-width/48 114 3/ hundredths/Change the upper two rings of the starting cage.'],
    sources:['subd','subdivision'],heading:'Refining connectivity and moving points are separate choices',
    evidence:'The first two examples start with 14 quads. Each pass makes four children per quad. A simple split leaves the original positions untouched. Catmull–Clark also computes new positions from neighbors. Loop subdivision starts with a triangulated version of the cage. The displayed meshes are finite refinements, not evaluations of the exact limit surface.',
    experiment:'Set Levels to two. The two quad methods both have 224 faces, yet their silhouettes differ. Compare the third method with 28 initial triangles. Switch to Surface to inspect silhouette changes.',
    pair:['linear-subdivide','catmull-clark','Simple vs Catmull–Clark','Watch the outline and count faces. The shape can change at the same polygon count.'],
    rows:[
      ['linear-subdivide','Simple subdivision','Splitting each side at its midpoint and inserting a face point adds editable rows without rounding the original planar sides.',
        'More polygons cannot restore missing curvature by themselves. A nonplanar face may also change how it is filled.',
        'Raise Levels and see whether the sharp outside corners move.',
        'Linearly refine the quad cage while keeping the original positions and planar faces intact.',
        'Check the original corners against the refined mesh. Verify four child quads per parent per level.'],
      ['catmull-clark','Catmull–Clark subdivision','New face and edge points pull on existing vertices. The same coarse cage converges toward a smoother shape.',
        'Unconstrained features can shrink or drift. A sharp rim usually needs local support or a crease.',
        'Inspect the shoulder near the dark band and the four upper corners.',
        'Apply Catmull–Clark to the supplied cage. Preserve intended silhouette landmarks with local support where required.',
        'Compare control and refined silhouettes. Check feature widths, unusual junctions and the face budget at the delivery level.'],
      ['loop-subdivision','Loop subdivision','Each triangle splits into four. Opposite vertices influence edge points, and the number of neighbors changes the smoothing weight at old points.',
        'Loop expects triangles. The starting diagonals affect the resulting shape, particularly around asymmetric corners.',
        'Follow the triangles across the dark band. Check the starting and final counts.',
        'Use Loop subdivision on a consistently triangulated cage. Preserve shared edge vertices and the intended outline.',
        'Verify four child triangles per parent, consistent shared midpoints and no new border edges.']
    ]
  });
  lesson({
    model:'crease',group:'Keeping a rim crisp',question:'How can I stop a top edge melting under subdivision?',selector:'Rim control',
    defaults:[9,102],controls:['Sides/6 16//Change the radial resolution of the starting cage.','Rim radius/62 126 2/ hundredths/Adjust only the upper cylinder.'],
    sources:['subd','subdivision'],heading:'Change the rule or add nearby support',
    evidence:'The models all receive two Catmull–Clark passes. Free edges use the smooth rule. A fully sharp crease here uses midpoint edge points and a cubic boundary rule along the ring. Supporting loops place extra rows just above and below the corner in profile. The gold descendants of the original rim can move during refinement.',
    experiment:'Compare the free edge with each alternative in Front. Check the maximum height against the original top at one unit. Then turn to an oblique angle and count the nearby rows.',
    pair:['rim-crease','rim-support','Crease vs support loops','Compare the face count and the narrow band around the rim. A crease and extra geometry can hold similar profiles.'],
    rows:[
      ['rim-rounding','Unrestrained rim','The top edge shares neighbors with the side wall and cap. Averaging their positions rounds the turn and lowers the top in this cage.',
        'A visible size change can spoil a fitted lid even when the new surface looks smooth.',
        'Compare the highest point with the original height of one unit.',
        'Round the free rim by subdivision. Keep the existing cage connectivity and leave the rim unconstrained.',
        'Measure the resulting height and top diameter. Compare the rounding with the intended clearance.'],
      ['rim-crease','Subdivision crease','A crease changes how the subdivider treats a marked edge. It can keep a tight change of direction without surrounding support rows.',
        'The crease must survive export and be understood by the next tool. A sharp crease still allows smoothing along its length.',
        'Follow the gold line near the top. Compare the face count with the free rim.',
        'Preserve the lip by marking the rim as a sharp subdivision crease. Keep the source vertex count fixed.',
        'Inspect the profile in both source and target tools. Verify the crease survives transfer and the rim stays at the required height.'],
      ['rim-support','Supporting edge loops','Placing extra rows close to the corner limits how far its neighbors pull it during subdivision.',
        'Crowded support rows raise the face count and can pinch where the loops meet other details.',
        'Look for the thin strips on both sides of the gold line.',
        'Add support loops around the rim and refine the mesh. Keep the nominal lip width and outside diameter.',
        'Inspect the transition under a moving highlight. Verify the width and compare the added polygon cost.']
    ]
  });
  lesson({
    model:'profile',group:'Edge profiles',question:'How do I make the top edge catch a narrow band of light?',selector:'Profile',
    choices:['Chamfer','Convex round','Concave cove','Stepped rebate'],defaults:[49,10],
    controls:['Profile span/19 70 3/ hundredths/Use the same radial and vertical setback.','Sides/6 20//Change how many facets surround the part.'],
    sources:[rhino('Chamfered edges','chamferedge'),rhino('Fillets','filletedge'),
      blender('Bevel profiles and segments','meshes/editing/vertex/bevel_vertices','5.3')],
    heading:'The cross-section determines the highlight',
    evidence:'These are modeled profiles around a polygonal head. The chamfer uses one sloping strip. The convex and concave profiles sample opposite quarter circles with six strips. The stepped profile changes direction abruptly. These are geometric constructions in radial section. A CAD fillet can instead supply a continuous tangent surface.',
    experiment:'Use the same span. Choose Surface and orbit under the fixed studio light. Switch back to Faces + edges and trace each amber band in side view.',
    pair:['chamfer','roundover','Chamfer vs roundover','Compare one broad planar band with the succession of narrower faces on the rounded rim.'],
    rows:[
      ['chamfer','Chamfer','A straight cut across the corner creates a separate planar strip on each side. Its facing can catch light independently of the cap and body.',
        'The flat strip can look too angular for a rolled edge. Wide cuts can consume the available flat area.',
        'Follow the single amber strip around the head.',
        'Replace the sharp top corner with a single chamfer. Keep the overall height and maximum body radius.',
        'Inspect a radial section for a straight transition and confirm a single band between the two setbacks.'],
      ['roundover','Convex roundover','A curved outward shoulder spreads the change in surface direction across several narrow strips.',
        'Too few segments produce a stepped highlight. A broad radius reduces the usable top surface.',
        'Orbit slowly and watch the sequence of lit strips move across the convex edge.',
        'Round the outer rim with a convex profile. Preserve its two setback points and the overall envelope.',
        'Compare the silhouette at delivery scale and inspect the highlight for faceting. Measure the top flat.'],
      ['cove','Concave cove','An inward arc scoops away material between the same two setbacks. The deepest part sits inside the chamfer line.',
        'The cove can remove more material than the wall allows. A concave section needs enough room behind the rim.',
        'Rotate toward the side and compare the hollow profile with the roundover.',
        'Cut a concave cove between the lip and body. Preserve the cap height and the two profile endpoints.',
        'Inspect a section for inward curvature. Measure the remaining wall at its narrowest point.'],
      ['stepped-rim','Stepped rim','Alternating ledges and short upright walls splits a continuous edge into discrete shoulders.',
        'Small steps can disappear at distance. Closely spaced faces complicate a later bevel.',
        'Look for two abrupt changes of direction where the rounded rim would have a continuous arc.',
        'Replace the sloping rim with a stepped profile. Keep the same total rise and radial setback.',
        'Verify each intended landing is flat and each riser is upright. Check the steps remain visible at delivery size.']
    ]
  });
  lesson({
    model:'poles',group:'Edge flow at a pole',question:'Why do edge loops stop even though every face is a quad?',selector:'Center junction',
    choices:['Four edges','Three edges','Five edges','Six edges'],defaults:[93,2],
    controls:['Center rise/27 132 3/ hundredths/Lift only the source point at the middle.','Levels/1 3//Apply repeated Catmull–Clark refinement with open edges.'],
    sources:['subd','loops'],heading:'Count the edges meeting at the vertex',
    evidence:'Valence counts incident edges. In the interior of a regular quad grid the expected count is four. Other counts produce extraordinary vertices. These open patches change the number of sectors around their center, so their outer footprints differ too. The gold spokes identify the center after refinement.',
    experiment:'Choose Top and count only the edges touching the gold point. Increase Levels. The outer patch gains detail but the center keeps its original valence.',
    pair:['regular-quad-point','five-pole','Four-way vs five-way junction','Count the gold spokes. Every surrounding face is still a quad.'],
    rows:[
      ['regular-quad-point','Regular quad vertex','Four incident edges let two rows continue across a regular interior portion of a quad grid.',
        'Regular connectivity alone does not ensure even spacing or smooth highlights. Point placement still matters.',
        'Trace the two pairs of opposite edges at the center.',
        'Keep a regular four-valence junction in the deformation area. Preserve continuous rows along both axes.',
        'Count the four incident edges after refinement and inspect both crossing paths.'],
      ['three-pole','Three-edge pole','Three quad sectors meet at the center. One familiar pair of crossing rows can no longer continue as in a four-way grid.',
        'An interrupted row can be useful for redirecting topology. Avoid placing the junction blindly on a sharp, moving crease.',
        'Follow the three short gold spokes from the raised point.',
        'Route three quad sectors into one controlled junction. Keep the neighboring surface continuous.',
        'Confirm a single three-valence interior vertex and inspect the surface after smoothing and bending.'],
      ['five-pole','Five-edge pole','A fifth spoke introduces another direction for a row of faces. This can redirect the flow without introducing a triangle.',
        'Unevenly spaced sectors can concentrate curvature or make a visible dent.',
        'Count five spokes. Trace where each reaches the next ring.',
        'Redirect the extra quad row into a five-way pole away from the principal bending line. Preserve the silhouette.',
        'Inspect the five sectors under subdivision. Check spacing and compare the highlight before and after bending.'],
      ['six-pole','Six-edge quad pole','Six quad sectors converge at one point. Subdivision uses a neighborhood with more contributors than a regular quad junction.',
        'Six is regular for a triangular Loop mesh. In this quad patch it is extraordinary. The face type changes the interpretation.',
        'Compare the six center spokes with the four sides of each adjoining face.',
        'Audit the high-valence quad junction. Preserve the required branch directions and redistribute its surrounding points evenly.',
        'Count incident edges and inspect the subdivided center for a local bump or pinch.']
    ]
  });
})();
