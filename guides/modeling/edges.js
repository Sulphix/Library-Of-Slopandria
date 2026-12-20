(() => {
  'use strict';
  const {lesson}=window.meshLab;
  lesson({
    model:'panel',group:'Panel borders',question:'How do I make a row of inset or raised panels?',selector:'Panel method',
    defaults:[4,13,28],controls:['Panels/2 6//Divide the plate into equal source faces.','Inset/5 22/ hundredths/Measure inward from the active border.','Depth/8 42 2/ hundredths/Lower the recess or raise the key.'],
    sources:['inset','extrude'],heading:'One shared border or a border per tile?',
    evidence:'Insetting creates a border and a smaller region. Extrusion gives the result depth. Each rim in this fixture uses a fixed planar distance in model units. The region example distributes the interior points evenly across the new span. Raised keys shrink once more as they project outward.',
    experiment:'Set Panels to four. Compare one long region with four separate recesses. Check the surfaces between tiles from the front and inspect the wall depth from an angle.',
    pair:['inset-region','inset-individual','Shared vs individual borders','Look at the strips between adjacent panels. Only one version creates internal frames.'],
    rows:[
      ['inset-region','Region inset','One border surrounds the outside of the selection. Interior edges stay within a single continuous recess.',
        'A shared recess cannot leave full-height strips between the individual tiles.',
        'Follow the top border across the entire plate. The interior wire lines sit on the lowered floor.',
        'Inset the selected front faces as one connected region, then recess that region. Keep the outside dimensions fixed.',
        'Trace one continuous outer frame. Check for a single floor depth and no extra internal walls.'],
      ['inset-individual','Individual face insets','Each tile keeps a border on all sides. Neighboring borders meet in a solid divider between the openings.',
        'A margin large enough for a wide panel may leave a narrow one with almost no interior.',
        'Compare a divider between panels with the narrower margin at the left edge.',
        'Give every panel its own inset border and recess. Preserve the plate outline and the original panel centers.',
        'Count the openings and check all divider widths. Inspect the smallest panel for collapsed corners.'],
      ['raised-boss','Raised panel bosses','Projecting the inset faces outward makes raised pads. Smaller caps leave a sloping transition to the shared plate.',
        'Neighboring pads can crowd each other, especially when another bevel is added.',
        'Orbit sideways to see the amber caps stand proud of the front plate.',
        'Raise the inset panels into tapered pads. Keep their footprints, spacing and plate thickness.',
        'Inspect a side view for consistent height and a front view for equal cap size. Check the gaps between pads.']
    ]
  });
  lesson({
    model:'cap',group:'Closing a rim',question:'Should I close a round hole with triangles or quads?',selector:'Rim fill',
    choices:['Open rim','One n-gon','Triangle fan','Quad grid'],
    defaults:[4,82],controls:['Edges per quarter/2 8//Four equal groups form the boundary.','Mouth radius/54 108 2/ hundredths/Resize the top ring without moving its center.'],
    sources:['primitives','grid','structure'],heading:'Different face layouts can have the same silhouette',
    evidence:'A flat polygon can use one boundary face, a triangular fan or a grid of quads. Here the grid maps a square lattice onto the circular rim. Each of its four sides consumes an equal number of boundary edges. The polygon count differs from the number of triangles used to display the cap.',
    experiment:'Set Edges per quarter to four. Use Top. A 16-sided cap has one polygon and 14 display triangles, the fan has 16 triangular faces, and the grid has 16 quads. Compare totals against the open rim.',
    pair:['cap-fan','grid-fill','Fan vs grid','Look for the central spoke junction in the fan and the four broad changes of direction in the grid.'],
    rows:[
      ['uncapped-rim','Open rim','Leaving out the top face exposes the interior. Each edge of the opening has just one adjoining polygon.',
        'A single surface has no physical wall thickness. Looking into the opening exposes back faces.',
        'Choose Check borders and count the open edges. Rotate to see the bottom.',
        'Leave the designated top rim open. Keep the side profile and the sealed bottom.',
        'Confirm exactly one border loop with the expected number of edges. Inspect the interior from above.'],
      ['ngon-cap','N-gon cap','One planar face spans the rim without adding center points. This keeps the editable surface simple.',
        'A deformed or concave cap can depend on hidden triangulation. Plan for the exported shape.',
        'Count the new faces against Open rim. Then compare the change in Tris.',
        'Close the planar rim with a single polygon using its existing boundary vertices. Preserve the side walls.',
        'Check coplanarity and outward winding. Inspect the triangles produced by the actual export.'],
      ['cap-fan','Triangle fan cap','A center point connects to every boundary edge, making a radial layout with predictable spokes.',
        'A high-valence center concentrates many triangles at one point. Bending the cap can make a visible pinch.',
        'Find the gold center point. Compare the number of spokes with the rim edge count.',
        'Fill the convex rim with a fan from one centered vertex. Keep the boundary positions unchanged.',
        'Verify one triangle per boundary edge, a shared center and consistent orientation.'],
      ['grid-fill','Quad grid fill','A grid spans pairs of opposite arcs. Edge paths can continue across the cap without meeting at one center.',
        'A rectangular grid needs compatible opposite side counts. Near the four corners, quads can become narrow.',
        'Follow a row from one arc across the center to the opposite arc.',
        'Fill the circular opening with a connected quad grid. Preserve the boundary and align the four corner transitions.',
        'Check the number of rows and columns. Inspect corner face shapes and confirm there are no duplicate border points.']
    ]
  });
  lesson({
    model:'bridge',group:'Joining sections',question:'Why does a tube twist between two matching openings?',selector:'Bridge',
    defaults:[7,105],controls:['Corners/5 14//Use the same number on both ends.','Half-span/55 135 5/ hundredths/Move the end rings apart symmetrically.'],
    sources:['bridge'],heading:'A bridge needs a vertex correspondence',
    evidence:'Bridging connects two edge chains. A starting index offset changes which upper point corresponds to the first lower point. In this example one step means 360 degrees divided by the corner count. The curved version adds five rings and shapes the waist with a sine profile.',
    experiment:'Track the amber strip from the bottom ring to the top. Compare the first two methods in Top view, then switch to the extra cuts and inspect from the side.',
    pair:['bridge-straight','bridge-offset','Aligned vs shifted bridge','Follow the amber panel and count its shift in corners. Both versions use one span.'],
    rows:[
      ['bridge-straight','Aligned edge bridge','Matching the same corner on both ends gives each new side a direct path along the tube.',
        'A straight bridge changes direction abruptly at its ends if the neighboring surface needs a curved join.',
        'The centers of the amber panel endpoints have matching angles around the axis.',
        'Bridge the two equal-count rings with one band of quads. Keep their original positions and align a marked corner.',
        'Trace the marked side from end to end. Confirm one quad per pair of boundary edges.'],
      ['bridge-offset','Bridge twist offset','Connecting every lower vertex to the next upper one makes a twist without moving either end ring.',
        'A large index offset can cross walls or create severely skewed quads.',
        'Choose Top and trace the gold strip. Increase Corners and watch the one-step angle decrease.',
        'Offset the bridge correspondence by one vertex. Keep both rings fixed and preserve winding.',
        'Check the signed offset at every corner. Inspect the triangulated panels for unwanted folds.'],
      ['bridge-cuts','Intermediate bridge cuts','Extra sections distribute the turn and give the tube a narrower waist without moving its end rings.',
        'Adding rings alone does not create curvature. Their positions determine the profile.',
        'Count six bands and follow the narrowing gold strip along the side.',
        'Add intermediate rings to the existing one-step bridge. Shape a continuous waist and preserve both ends.',
        'Inspect the side profile, the progression of the turn and the spacing between successive rings.']
    ]
  });
  lesson({
    model:'segments',group:'Placing edge cuts',question:'Where should a support loop sit on a sloping part?',selector:'Cuts',
    defaults:[12,58],controls:['Sides/6 20//Count edges in a single ring.','Slide/16 84 2/%/Move the cut center between the two shoulder rings.'],
    sources:['cut','loops'],heading:'Adding a control row without changing the form',
    evidence:'A cut across a band of quads creates a new connected row. Sliding its vertices by a common fraction follows the existing struts. All three fixtures preserve the original straight side faces. A pair marks a wider strip and a triple puts adjacent support rows close to a central line.',
    experiment:'Fix Sides at 12 and compare the added vertex counts. Switch to Surface. The profile should stay the same because each cut point lies on an existing edge.',
    rows:[
      ['loop-cut','Loop cut and slide','Splitting each side at the same fraction produces a new ring that follows the sloped wall.',
        'Equal fractions on unequal edges do not necessarily make a constant-width strip.',
        'Adjust Slide. Watch the ring narrow as it moves upward.',
        'Insert one continuous edge loop through the sloped quad band. Preserve the outer profile.',
        'Overlay the old and new silhouettes. Count one new point on each crossed strut.'],
      ['paired-cuts','Paired loop cuts','Two rows bound a strip that can be raised, recessed or assigned its own material.',
        'If either cut reaches an existing edge, the strip can collapse or leave duplicate geometry.',
        'The gold lines move together and leave a band between them.',
        'Cut a band between two parallel rings on the housing. Preserve existing side slopes and an even fractional spacing.',
        'Trace a complete strip between the cuts and check both neighboring bands for collapsed faces.'],
      ['support-triplet','Center and flanking loops','Two close rows around a center row reserve neighboring support before a ridge is lifted.',
        'Closely packed loops can make later smoothing too sharp and consume detail where the surface stays flat.',
        'Compare the spacing around the middle gold row with the rest of the wall.',
        'Add a center loop and two nearby flanking loops for a future ridge. Leave the current face planes intact.',
        'Check the gap on both sides of the center and confirm the three loops remain separate around the form.']
    ]
  });
})();
