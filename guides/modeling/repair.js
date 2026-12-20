(() => {
  'use strict';
  const {lesson,blender}=window.meshLab;
  const orientation=['CGAL · Orienting a mesh','https://doc.cgal.org/latest/PMP_Mesh_repair/group__PMP__orientation__grp.html'];
  const sides='Sides/6 20//Count edges around the same circular body.';
  lesson({
    model:'integrity',group:'Inspecting mesh edges',question:'Which edges should I check before treating a mesh as a solid?',selector:'Fixture',
    choices:['Open rim','Hidden divider','Reversed strip','Consistent shell'],defaults:[12,87],
    controls:[sides,'Shoulder radius/57 135 3/ hundredths/Resize the two rings bounding the band.'],
    sources:['repair','topology',blender('Selecting non-manifold geometry','meshes/selecting/all_by_trait','5.0')],
    heading:'Count incident faces and compare their edge directions',
    evidence:'Check borders marks an edge in gold when one polygon uses it. Red marks an edge with three or more faces or two faces traversing it in the same direction. The three counts distinguish these conditions. Passing this screen alone does not establish a watertight mesh. Also check vertex fans, orientation, duplicate points and self-intersection.',
    experiment:'Set Sides to 12. Compare a missing cap, a hidden divider and a reversed band. Expect 12 open edges, 12 branch edges or 24 orientation conflicts respectively. Try Face orientation to isolate the reversed band.',
    pair:['divider-face','consistent-shell','Hidden divider vs clean shell','Look for the ring of three-face edges. The outer appearance can remain identical.'],
    rows:[
      ['one-face-edge','One-face edges','An edge with one incident face lies on a surface boundary. Removing the cap exposes a whole loop of such edges.',
        'Open edges can be intentional on sheets and uncapped surfaces. Establish the required boundary first.',
        'In Check borders, count the gold edges around the missing lid.',
        'Audit one-face edges and classify intentional openings separately. Preserve the designed outer contour.',
        'Compare the boundary loops against the expected openings and flag any unplanned seam.'],
      ['divider-face','Hidden internal face','An internal divider adds a third polygon along its junction with the outer wall. The outside can look intact.',
        'An edge-incidence test misses internal shells that never share an edge with the exterior.',
        'Find the red ring in Check borders. Compare it with the unmarked Surface view.',
        'Identify the internal divider and remove only the unwanted face. Preserve the shared exterior wall.',
        'Check the suspect edges return to two incident faces and compare the external silhouette before and after the edit.'],
      ['orientation-conflict','Inconsistent edge directions','Flipping a whole band leaves its interior neighbors consistent with each other. Both outer seams now have conflicting directions.',
        'An entirely reversed closed shell can have zero local conflicts. Local agreement cannot identify outside on its own.',
        'Inspect both red rings, then choose Face orientation to identify the strip between them.',
        'Find adjacent faces that traverse a shared edge in the same direction. Correct the affected region without moving vertices.',
        'Recount winding conflicts, then verify the shell faces the intended side.'],
      ['consistent-shell','Closed edge incidence','Every edge has two incident polygons with opposite directions around it. The shell passes this local connectivity check.',
        'A self-intersection or a point joining separate fans can still pass. This is one stage of a broader audit.',
        'Check that all three counters are zero, then compare the hidden divider case.',
        'Verify the closed-shell edge contract without changing geometry. Report boundary edges, branches and inconsistent directions separately.',
        'Use a known open rim, a three-face divider and a reversed strip as negative controls. Check vertex fans and intersections separately.']
    ]
  });
  lesson({
    model:'winding',group:'Inside and outside',question:'Why does the outside disappear when I enable back-face culling?',selector:'Winding',
    defaults:[10,99],controls:[sides,'Half-height/63 126 3/ hundredths/Move the end caps while keeping the shoulder start fixed.'],
    sources:[orientation,blender('Recalculating normals','meshes/editing/mesh/normals')],heading:'A local conflict and a globally inverted shell differ',
    evidence:'Vertex order defines the geometric front of each polygon. The viewer draws both sides for comparison. Blue denotes a front face toward the camera and red a back face. A renderer that culls back faces can hide those red polygons. Reversing every polygon preserves agreement between neighboring faces.',
    experiment:'Use Face orientation and rotate the closed shell. Compare the all-red and all-blue versions. Both report zero winding conflicts. The reversed band instead produces two rings of local disagreement.',
    rows:[
      ['outward-winding','Outward winding','Consistent outward face order points the front side toward an exterior viewer.',
        'The expected orientation depends on the surface. Interiors and intentionally open sheets require their own convention.',
        'The visible outside is blue as the part turns.',
        'Orient the closed part outward while preserving connectivity and all vertex positions.',
        'Check the exterior from several directions with culling on. For a simple closed shell verify the expected signed volume.'],
      ['flipped-band','Locally flipped faces','A reversed strip faces inward while the rest faces outward. A one-sided material can make that strip look like a hole.',
        'A two-sided material can conceal the error. Changing the material alone leaves inconsistent winding.',
        'Find the red shoulder between blue faces. Compare the number of conflicting edges with Sides.',
        'Reverse only the incorrectly wound strip. Preserve the exterior shape, neighboring winding and material assignment.',
        'Verify the strip matches both neighbors and inspect the same orientation overlay after export.'],
      ['inverted-shell','Inverted shell','Reversing the entire closed component makes the outside show its back faces while all adjacent edge directions still agree.',
        'A local consistency check will miss this case. Decide which side should be outward before flipping a cavity.',
        'Every visible polygon is red, yet the conflict count remains zero.',
        'Correct the globally inverted exterior component. Keep intended internal cavities and the original vertex coordinates.',
        'Check an exterior one-sided rendering and compare the sign of enclosed volume before and after correction.']
    ]
  });
  lesson({
    model:'seam',group:'Joining tiled surfaces',question:'Why can two perfectly aligned tiles still crack apart?',selector:'Joint',
    choices:['T-junction','Separate rows','Matched and welded'],defaults:[4,68],
    controls:['Row pairs/2 7//The denser edge gets two rows per pair.','Side depth/20 95 3/ hundredths/Incline both panels without moving the seam.'],
    sources:['repair',['TU Dresden · Terrain seams and T-junctions','https://tu-dresden.de/ing/informatik/smt/cgv/ressourcen/dateien/lehre/ss-2024/scivis/05_SciVis_Terrain.pdf?lang=en#page=22']],
    heading:'Positions have to match along the whole edge',
    evidence:'One long edge can geometrically coincide with two shorter edges without sharing the middle vertex. The T-junction model already merges equal positions. The separate-row version has equal subdivisions but independent indices. In the repaired version the two rows share both positions and connectivity. The readout counts only open edges on the central join.',
    experiment:'Use Front. Count the rows entering the seam from either side. Switch to Check borders to distinguish the intentional outer perimeter from the open internal boundary.',
    rows:[
      ['t-junction','T-junction','A vertex on the dense side ends halfway along the other panel’s edge. Welding equal positions cannot split that longer edge.',
        'The crack may be invisible at rest. Displacement or independent rounding can expose it later.',
        'Trace one short edge that ends between two vertices on the other side.',
        'Insert matching vertices wherever a fine boundary meets a longer edge. Preserve the existing surface and edge positions.',
        'Check that both sides use identical ordered subdivisions and test the join under displacement.'],
      ['unstitched-border','Unstitched borders','The two rows have equal spacing but each owns separate indices. Their geometry coincides while the mesh still has two boundaries.',
        'A split can be deliberate for separately moving components. Confirm the intended ownership before stitching.',
        'The row counts match, but the center seam still appears in gold.',
        'Find geometrically matching edge chains with separate indices. Preserve intended exterior borders and material discontinuities.',
        'Compare matched positions and incident faces. Confirm only the intended interface is unstitched.'],
      ['stitched-border','Conforming interface','Matching the row positions and sharing their vertices gives both panels the same boundary edges. Each join edge now has a face on each side.',
        'Position welding does not guarantee consistent material, texture or shading attributes across the seam.',
        'The center line loses its gold border highlight. The outside perimeter stays open.',
        'Stitch the matching tile borders into a conforming interface. Preserve the outside boundaries and corner attributes.',
        'Check two incident faces per internal seam edge. Move a joined point and verify that both sides follow.']
    ]
  });
  lesson({
    model:'contact',group:'Touching solids',question:'Is joining two solids at one corner enough to make one usable mesh?',selector:'Contact',
    defaults:[67,58],controls:['Block half-height/42 90/ hundredths/Scale both blocks by the same height.','Block half-depth/38 86 2/ hundredths/Keep the chosen contact type as depth changes.'],
    sources:['subd','topology','repair'],heading:'Inspect each vertex neighborhood as well as each edge',
    evidence:'Starting at one incident face, the fan test walks through two-face edges around a vertex. If some incident faces remain unreachable, that neighborhood has a break. Two solids joined at a point can fail this test without any branch edge. A shared edge can have four incident faces. In the broad attachment the coincident internal faces have been removed.',
    experiment:'Choose X-ray. Compare the gold point on the corner contact with the highlighted branch edge on the edge contact. Check borders catches the latter. It misses the point-only junction.',
    rows:[
      ['bow-tie','Bow-tie vertex','Two closed parts share one point but no common face edge around it. That point has two disjoint fans of neighboring faces.',
        'Every edge can still have exactly two faces. A border-only test misses the defect.',
        'Find the gold contact point. Compare the split fan count with the branch edge count.',
        'Identify vertices whose incident faces form disconnected fans. Preserve the intended separate components or design a real connecting region.',
        'Traverse each fan through two-face edges. Verify no faces remain unreachable in a repaired neighborhood.'],
      ['branch-contact','Four-face edge','When two closed blocks meet along one welded edge, their four side polygons compete for that same edge.',
        'A local normal correction cannot remove the extra incident faces. The connection itself needs redesign.',
        'Inspect the gold junction and both marked endpoints. Check borders identifies the branch in red.',
        'Separate the edge-only contact or replace it with a finite joining region. Preserve intended outside surfaces.',
        'Verify two incident polygons per closed-shell edge and one connected fan at each endpoint.'],
      ['face-join','Shared-area join','A full contact patch allows the two internal faces to be removed and the remaining outer borders to be stitched.',
        'If the internal faces remain, the junction can still be non-manifold despite the broad contact.',
        'The shared seam has normal two-face adjacency and no split fan at either end.',
        'Join the matching contact patches into one solid. Remove both coincident interior faces and preserve the outer dimensions.',
        'Check the resulting component, edge directions, interior walls and enclosed volume.']
    ]
  });
  lesson({
    model:'genus',group:'Counting through-holes',question:'Can I tell whether a remesh closed a tunnel using just the mesh counts?',selector:'Surface',
    choices:['No tunnel','One tunnel','Two tunnels'],defaults:[161,38],
    controls:['Half-width/134 200 3/ hundredths/Resize the outside without moving the tunnels.','Half-depth/22 62 2/ hundredths/Change the plate thickness along Z.'],
    sources:[['University of Bern · Remeshing and Euler’s formula','https://slides.cgg.unibe.ch/GP20/09_Remeshing.html'],
      ['Geometry Central · Mesh element counts','https://geometry-central.net/surface/surface_mesh/basics/'],'topology'],
    heading:'A tunnel changes the relationship between vertices, edges and faces',
    evidence:'For one closed, connected, orientable manifold surface the Euler characteristic is V − E + F = 2 − 2g, where g counts handles. The face count here uses actual polygons, excluding their hidden display diagonals. A through-hole with inner walls changes the genus while keeping a closed boundary. A missing face leaves an open boundary instead.',
    experiment:'Compare the three forms. The value falls by two for each tunnel and stays fixed when the outside dimensions change. Check borders should find zero open edges for all three.',
    rows:[
      ['genus-zero','Closed genus-zero mesh','The solid plate has the surface topology of a sphere. Its corners and flat sides do not change the Euler characteristic of two.',
        'A total of two alone cannot prove the mesh is valid. Separate components and open boundaries change the interpretation.',
        'Check that vertices minus edges plus faces equals two.',
        'Audit the closed single-component form before remeshing. Preserve its genus-zero topology and outer shape.',
        'Check manifoldness and orientation first. Then confirm Euler characteristic two before and after the operation.'],
      ['genus-one','Single through-hole','A tunnel connects two openings with continuous interior walls. The genus rises to one while the Euler characteristic falls to zero.',
        'A blind recess has a floor and does not create the same tunnel. An open crack is also a different condition.',
        'Look through the opening from Front and inspect the walls from an angle.',
        'Retain the one intended through-hole during mesh repair. Preserve both exits and the surrounding plate.',
        'Verify a closed connected orientable manifold with Euler characteristic zero. Check physical clearance through the opening.'],
      ['genus-two','Two independent tunnels','Adding a second independent passage gives this single closed surface genus two and an Euler characteristic of negative two.',
        'A shared opening that merges both passages can change the topology. A count alone cannot identify which passage changed.',
        'Inspect the solid divider between the two openings and the displayed Euler calculation.',
        'Keep both passages and the separating wall through the remesh. Preserve the overall bounding dimensions.',
        'Check both paths independently and verify the closed orientable surface retains Euler characteristic negative two.']
    ]
  });
})();
